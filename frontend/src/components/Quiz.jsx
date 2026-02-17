import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';

const Quiz = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // --- STATE ---
    const [screen, setScreen] = useState('home');
    const [modules, setModules] = useState([]);
    const [topics, setTopics] = useState([]);
    const [currentModule, setCurrentModule] = useState(null);
    const [currentTopic, setCurrentTopic] = useState(null);

    const [questions, setQuestions] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [feedback, setFeedback] = useState('');
    const [loadingError, setLoadingError] = useState('');
    const [history, setHistory] = useState([]);

    // User Loading
    const [user, setUser] = useState(() => {
        try {
            const stored = sessionStorage.getItem('user');
            return stored ? JSON.parse(stored) : null;
        } catch(e) { return null; }
    });

    // --- INITIAL LOAD ---
    useEffect(() => {
        if (!user) { navigate('/'); return; }
        fetchHistory();
        if (user.assignedCourse) {
            fetch(`/api/content/modules/${user.assignedCourse.id}`)
                .then(res => res.json())
                .then(data => setModules(data))
                .catch(err => console.error("Failed to load modules", err));
        }
        // ✨ DYNAMIC TITLE: Default
        document.title = "CCEE Prepper | e-Prashikshan";
    }, [user, navigate]);

    // ✨ NEW EFFECT: UPDATE TITLE BASED ON SCREEN
    useEffect(() => {
        if (screen === 'quiz') {
            document.title = `Attempting: ${currentTopic?.name || 'Quiz'}...`;
        } else if (screen === 'results') {
            document.title = "Quiz Results | e-Prashikshan";
        } else if (screen === 'review') {
            document.title = "Reviewing Attempt | e-Prashikshan";
        } else {
            document.title = "CCEE Prepper | e-Prashikshan";
        }
    }, [screen, currentTopic]);

    // ✅ FIX 1: Use 'username' for fetching history
    const fetchHistory = async () => {
        try {
            const res = await fetch(`/api/quiz/history/${user.username}`);
            if(res.ok) {
                const data = await res.json();
                setHistory(data);
            }
        } catch (err) { console.error(err); }
    };

    // --- HANDLERS ---
    const handleModuleSelect = async (module) => {
        setCurrentModule(module);
        try {
            const res = await fetch(`/api/content/topics/${module.id}`);
            const data = await res.json();
            setTopics(data);
            setScreen('topic');
        } catch (err) { console.error(err); }
    };

    const handleTopicSelect = (topic) => {
        setCurrentTopic(topic);
        setScreen('loading');
        fetchQuizFromBackend(currentModule.name, topic.name);
    };

    const fetchQuizFromBackend = async (subjectName, topicName) => {
        setLoadingError('');
        try {
            // ✅ FIX 2: Send 'username' in the request so backend can check limits
            const response = await fetch(`/api/quiz/start?subject=${encodeURIComponent(subjectName)}&topic=${encodeURIComponent(topicName)}&username=${user.username}`);

            // ✅ FIX 3: Handle 403 Forbidden (Daily Limit Reached)
            if (response.status === 403) {
                const errorMsg = await response.text();
                throw new Error(errorMsg || "Daily limit reached for this topic.");
            }

            if (!response.ok) throw new Error("Backend server is offline.");

            const data = await response.json();

            // Handle empty pool gracefully
            if (data.length === 0) {
                throw new Error("Pool is generating. Please wait 10 seconds and try again.");
            }

            const preparedQuestions = data.map(q => ({...q, userSelected: null}));
            setQuestions(preparedQuestions);
            setScreen('quiz');
        } catch (err) {
            console.error(err);
            setLoadingError(err.message || 'Failed to load quiz.');
        }
    };

    const submitScoreToHistory = async (finalScore) => {
        try {
            const attemptData = {
                // ✅ FIX 4: Use 'username' for saving history
                username: user.username,
                subject: currentModule.name,
                topic: currentTopic.name,
                score: finalScore,
                totalQuestions: questions.length,
                quizSnapshot: JSON.stringify(questions)
            };
            await fetch('/api/quiz/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(attemptData)
            });
            fetchHistory(); // Refresh history list immediately
        } catch (err) { console.error(err); }
    };

    // --- QUIZ INTERACTION ---
    const handleOptionClick = (selectedOption) => {
        if (feedback) return;
        const updatedQuestions = [...questions];
        updatedQuestions[currentIndex].userSelected = selectedOption;
        setQuestions(updatedQuestions);

        const currentQ = questions[currentIndex];
        if (selectedOption === currentQ.correctOption) {
            setScore(prev => prev + 1);
            setFeedback('Correct!');
        } else {
            setFeedback(`Wrong! Correct: ${currentQ.correctOption}`);
        }
    };

    const nextQuestion = () => {
        setFeedback('');
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(currentIndex + 1);
        } else {
            setScreen('results');
            const finalScore = questions.filter(q => q.userSelected === q.correctOption).length;
            submitScoreToHistory(finalScore);
        }
    };

    const restart = () => {
        setScreen('home');
        setScore(0);
        setCurrentIndex(0);
        setFeedback('');
        setQuestions([]);
    };

    const handleLogout = () => {
        sessionStorage.removeItem('user');
        navigate('/');
    };

    const openReview = (snapshotJson) => {
        try {
            const pastQuestions = JSON.parse(snapshotJson);
            setQuestions(pastQuestions);
            setScreen('review');
        } catch (e) { console.error(e); }
    };

    // --- RENDERERS ---

    const renderHome = () => (
        <div style={{display:'grid', gridTemplateColumns:'2fr 1fr', gap:'30px', alignItems: 'start'}}>

            {/* LEFT: Modules List */}
            <div style={{background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', color: '#1f2937'}}>
                <h2 style={{fontSize:'1.4em', color:'#4b5563', marginBottom:'20px', borderBottom: '2px solid #f3f4f6', paddingBottom: '10px'}}>
                    Start a New Session ({user.assignedCourse ? user.assignedCourse.name : 'General'})
                </h2>

                {modules.length === 0 ? (
                    <p style={{color:'#9ca3af', fontStyle:'italic'}}>No modules found for this course. Ask your teacher to add content.</p>
                ) : (
                    <div className="essentials-grid-v6">
                        {modules.map(mod => (
                            <div key={mod.id} onClick={() => handleModuleSelect(mod)}
                                 className="essential-card-v6" style={{cursor:'pointer', textAlign:'center', border:'1px solid #e5e7eb', boxShadow:'none'}}>
                                <h3 style={{margin:0, fontSize: '1.1em'}}>{mod.name}</h3>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* RIGHT: History List */}
            <div style={{background:'white', padding:'25px', borderRadius:'12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', height:'fit-content', color: '#1f2937'}}>
                <h2 style={{fontSize:'1.2em', color:'#111827', marginTop:0, marginBottom:'20px'}}>Recent Activity</h2>

                {history.length === 0 ? (
                    <div style={{textAlign: 'center', padding: '20px', color: '#9ca3af', background: '#f9fafb', borderRadius: '8px'}}>
                        <p>No quizzes taken yet.</p>
                    </div>
                ) : (
                    <div style={{display:'flex', flexDirection:'column', gap:'12px', maxHeight: '500px', overflowY: 'auto'}}>
                        {history.map((attempt) => (
                            <div key={attempt.id} onClick={() => openReview(attempt.quizSnapshot)}
                                 style={{
                                     background:'#f9fafb', padding:'15px', borderRadius:'8px',
                                     border:'1px solid #e5e7eb', cursor:'pointer', transition:'all 0.2s',
                                     display:'flex', justifyContent:'space-between', alignItems:'center'
                                 }}
                                 onMouseOver={(e) => {
                                     e.currentTarget.style.borderColor = '#005a9c';
                                     e.currentTarget.style.background = '#f0f9ff';
                                     e.currentTarget.style.transform = 'translateX(5px)';
                                 }}
                                 onMouseOut={(e) => {
                                     e.currentTarget.style.borderColor = '#e5e7eb';
                                     e.currentTarget.style.background = '#f9fafb';
                                     e.currentTarget.style.transform = 'translateX(0)';
                                 }}
                            >
                                <div>
                                    <div style={{fontWeight:'600', color:'#374151', fontSize:'0.95em'}}>{attempt.topic}</div>
                                    <div style={{fontSize:'0.8em', color:'#9ca3af'}}>{new Date(attempt.attemptTime).toLocaleDateString()}</div>
                                </div>
                                <div style={{
                                    background: attempt.score / attempt.totalQuestions >= 0.7 ? '#dcfce7' : '#fee2e2',
                                    color: attempt.score / attempt.totalQuestions >= 0.7 ? '#166534' : '#991b1b',
                                    padding:'5px 10px', borderRadius:'6px', fontWeight:'bold', fontSize:'0.9em'
                                }}>
                                    {attempt.score}/{attempt.totalQuestions}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="lms-homepage-v7" style={{ display: 'flex', minHeight: '100vh', fontFamily: "'Segoe UI', sans-serif", background: '#f8fafc' }}>

            {/* INJECT CSS FOR SIDEBAR ANIMATIONS */}
            <style>
                {`
                    .sidebar-container {
                        width: 80px;
                        height: 100vh;
                        background: white;
                        border-right: 1px solid #e2e8f0;
                        display: flex;
                        flex-direction: column;
                        position: sticky;
                        top: 0;
                        transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                        z-index: 50;
                        box-shadow: 4px 0 20px rgba(0,0,0,0.02);
                        overflow: hidden;
                    }

                    .sidebar-container:hover {
                        width: 260px;
                    }

                    .sidebar-link {
                        display: flex; 
                        align-items: center; 
                        padding: 14px 24px;
                        color: #64748b; 
                        text-decoration: none;
                        font-weight: 600;
                        white-space: nowrap;
                        transition: all 0.2s;
                        border-left: 3px solid transparent;
                        gap: 16px; 
                    }

                    .sidebar-link:hover {
                        background: #f1f5f9;
                        color: #0f172a;
                    }

                    .sidebar-link.active {
                        background: #eff6ff;
                        color: #2563eb;
                        border-left-color: #2563eb;
                    }

                    .sidebar-text, .profile-text, .footer-text {
                        opacity: 0;
                        transition: opacity 0.2s ease-in;
                        pointer-events: none;
                    }

                    .sidebar-container:hover .sidebar-text,
                    .sidebar-container:hover .profile-text,
                    .sidebar-container:hover .footer-text {
                        opacity: 1;
                        transition-delay: 0.1s;
                    }

                    .logout-btn {
                        width: 100%;
                        background: transparent;
                        color: #ef4444;
                        border: none;
                        padding: 14px 24px;
                        font-weight: 600;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        gap: 16px;
                        white-space: nowrap;
                        transition: all 0.2s;
                        font-family: inherit;
                        font-size: 1rem;
                    }
                    .logout-btn:hover {
                        background: #fef2f2;
                        color: #dc2626;
                    }

                    .nav-icon {
                        width: 24px;
                        height: 24px;
                        flex-shrink: 0;
                        stroke-width: 2px;
                    }
                `}
            </style>

            {/* ========================================== */}
            {/* 🚪 COLLAPSIBLE SIDEBAR */}
            {/* ========================================== */}
            <nav className="sidebar-container">

                {/* 1. PROFILE SECTION */}
                <div style={{ padding: '20px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '15px', height: '80px', boxSizing: 'border-box' }}>
                    <div style={{
                        minWidth: '40px', height: '40px',
                        background: '#2563eb',
                        borderRadius: '10px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 'bold', fontSize: '1.2em', color: 'white',
                    }}>
                        {user?.firstName ? user.firstName[0].toUpperCase() : 'U'}
                    </div>
                    <div className="profile-text">
                        <div style={{ fontWeight: '700', color: '#1e293b', fontSize: '1em' }}>{user?.firstName}</div>
                        <div style={{ fontSize: '0.7em', color: '#64748b', textTransform:'uppercase', letterSpacing:'0.5px' }}>{user?.role}</div>
                    </div>
                </div>

                {/* 2. MENU */}
                <div style={{ flex: 1, padding: '20px 0', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <Link to="/dashboard" className={`sidebar-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>
                        <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
                        <span className="sidebar-text">Dashboard</span>
                    </Link>

                    <Link to="/attendance" className={`sidebar-link ${location.pathname === '/attendance' ? 'active' : ''}`}>
                        <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                        <span className="sidebar-text">Attendance</span>
                    </Link>

                    <Link to="/quiz" className={`sidebar-link ${location.pathname === '/quiz' ? 'active' : ''}`}>
                        <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="22" y1="12" x2="18" y2="12"></line><line x1="6" y1="12" x2="2" y2="12"></line><line x1="12" y1="6" x2="12" y2="2"></line><line x1="12" y1="22" x2="12" y2="18"></line></svg>
                        <span className="sidebar-text">CCEE Prepper</span>
                    </Link>
                </div>

                {/* 3. LOGOUT FOOTER */}
                <div style={{ borderTop: '1px solid #f1f5f9', background: '#ffffff', paddingBottom: '10px' }}>
                    <button onClick={handleLogout} className="logout-btn">
                        <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                        <span className="sidebar-text">Logout</span>
                    </button>
                    <div className="footer-text" style={{ textAlign: 'center', color: '#94a3b8', fontSize: '0.7em', paddingBottom: '10px' }}>
                        e-Prashikshan v1.0
                    </div>
                </div>
            </nav>

            {/* --- MAIN CONTENT (Flex wrapper) --- */}
            <main className="main-content-v7" style={{flex: 1, padding: '30px', overflowY: 'auto'}}>
                <div style={{marginBottom: '30px'}}>
                    <h1 style={{fontSize: '2em', color: '#111827', margin: 0}}>CCEE Exam Prepper</h1>
                    <p style={{color: '#6b7280', marginTop: '5px'}}>AI-Powered Mock Tests & Revision History</p>
                </div>

                {screen === 'home' && renderHome()}

                {screen === 'topic' && currentModule && (
                    <div style={{background: 'white', padding: '40px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', color: '#1f2937'}}>
                        <h3 style={{marginBottom:'20px', fontSize: '1.5em'}}>Select a Topic in <span style={{color:'#005a9c'}}>{currentModule.name}</span></h3>

                        {topics.length === 0 ? (
                            <p>No topics added yet.</p>
                        ) : (
                            <div className="essentials-grid-v6">
                                {topics.map(topic => (
                                    <div key={topic.id} onClick={() => handleTopicSelect(topic)}
                                         className="essential-card-v6" style={{cursor:'pointer', textAlign:'center'}}>
                                        <h3>{topic.name}</h3>
                                    </div>
                                ))}
                            </div>
                        )}
                        <button onClick={() => setScreen('home')} style={{marginTop:'30px', padding:'10px 20px', background:'#eee', border:'none', borderRadius:'6px', cursor:'pointer'}}>Back</button>
                    </div>
                )}

                {/* --- LOADING SCREEN --- */}
                {screen === 'loading' && (
                    <div style={{textAlign:'center', padding:'100px', background: 'white', borderRadius: '12px', color: '#1f2937'}}>
                        <div className="spinner" style={{border:'4px solid #f3f3f3', borderTop:'4px solid #005a9c', borderRadius:'50%', width:'50px', height:'50px', animation:'spin 1s linear infinite', margin:'0 auto 20px'}}></div>
                        <p style={{fontSize: '1.1em', fontWeight: '500'}}>Fetching questions from the pool...</p>
                        {loadingError && (
                            <div style={{marginTop: '20px'}}>
                                <p style={{color:'#dc2626', fontWeight: 'bold'}}>{loadingError}</p>
                                <button onClick={() => setScreen('home')} style={{marginTop: '10px', padding: '8px 16px', background: '#e5e7eb', border: 'none', borderRadius: '6px', cursor: 'pointer'}}>Back</button>
                            </div>
                        )}
                        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                    </div>
                )}

                {screen === 'quiz' && questions.length > 0 && (
                    <div style={{
                        background: 'white',
                        padding: '40px',
                        borderRadius: '12px',
                        maxWidth: '900px',
                        margin: '0 auto',
                        color: '#1f2937'
                    }}>
                        <div style={{display:'flex', justifyContent:'space-between', marginBottom:'15px', fontWeight:'600', color:'#6b7280'}}>
                            <span>Question {currentIndex + 1} of {questions.length}</span>
                            <span>Score: {score}</span>
                        </div>
                        <h2 style={{fontSize:'1.3em', marginBottom:'25px', color:'#111827'}}>{questions[currentIndex].questionText}</h2>
                        <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
                            {questions[currentIndex].options.map((opt, idx) => (
                                <div key={idx} onClick={() => handleOptionClick(opt)}
                                     style={{
                                         padding:'16px 20px',
                                         border: feedback && opt === questions[currentIndex].correctOption ? '2px solid #22c55e' :
                                             feedback && opt !== questions[currentIndex].correctOption && feedback.includes('Wrong') ? '2px solid #ef4444' :
                                                 '2px solid #e5e7eb',
                                         borderRadius:'10px', cursor:'pointer', background:'white',
                                         color: '#374151',
                                         transition: 'all 0.2s'
                                     }}
                                     onMouseOver={(e) => { if(!feedback) e.currentTarget.style.borderColor = '#005a9c'; }}
                                     onMouseOut={(e) => { if(!feedback) e.currentTarget.style.borderColor = '#e5e7eb'; }}
                                >
                                    {opt}
                                </div>
                            ))}
                        </div>
                        {feedback && (
                            <div style={{marginTop:'30px', textAlign:'right'}}>
                                <span style={{fontWeight:'bold', marginRight:'20px', color: feedback === 'Correct!' ? '#16a34a' : '#dc2626'}}>{feedback}</span>
                                <button onClick={nextQuestion} style={{background:'#005a9c', color:'white', border:'none', padding:'12px 30px', borderRadius:'8px', cursor:'pointer'}}>
                                    {currentIndex < questions.length - 1 ? 'Next' : 'Finish'}
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {screen === 'results' && (
                    <div style={{textAlign:'center', padding:'60px 20px', background: 'white', borderRadius: '12px', color: '#1f2937'}}>
                        <h2 style={{fontSize:'2.5em', color:'#005a9c'}}>You Scored {score} / {questions.length}</h2>
                        <button onClick={restart} style={{marginTop:'30px', background:'#005a9c', color:'white', border:'none', padding:'14px 30px', borderRadius:'8px', cursor:'pointer'}}>Back to Menu</button>
                    </div>
                )}

                {screen === 'review' && (
                    <div style={{background: 'white', padding: '40px', borderRadius: '12px', color: '#1f2937'}}>
                        <div style={{display:'flex', justifyContent:'space-between', marginBottom:'30px'}}>
                            <h2 style={{margin:0, color:'#005a9c'}}>Review Attempt</h2>
                            <button onClick={() => setScreen('home')} style={{background:'#e5e7eb', border:'none', padding:'8px 16px', borderRadius:'6px', cursor:'pointer', color:'#374151'}}>Close</button>
                        </div>
                        {questions.map((q, i) => (
                            <div key={i} style={{marginBottom:'40px', borderBottom:'2px solid #f3f4f6', paddingBottom:'30px'}}>
                                <p style={{fontWeight:'bold', fontSize:'1.1em', marginBottom:'15px'}}>{i+1}. {q.questionText}</p>

                                <div style={{display:'flex', flexDirection:'column', gap:'8px'}}>
                                    {q.options.map((opt, idx) => {
                                        const isCorrect = opt === q.correctOption;
                                        const isSelected = opt === q.userSelected;
                                        const isWrongSelection = isSelected && !isCorrect;

                                        let bgColor = 'white';
                                        let borderColor = '#e5e7eb';
                                        let textColor = '#374151';

                                        if (isCorrect) {
                                            bgColor = '#dcfce7';
                                            borderColor = '#22c55e';
                                            textColor = '#14532d';
                                        } else if (isWrongSelection) {
                                            bgColor = '#fee2e2';
                                            borderColor = '#ef4444';
                                            textColor = '#7f1d1d';
                                        }

                                        return (
                                            <div key={idx} style={{
                                                padding:'12px 15px',
                                                border: `2px solid ${borderColor}`,
                                                background: bgColor,
                                                color: textColor,
                                                borderRadius:'8px',
                                                fontWeight: isCorrect || isSelected ? '600' : 'normal'
                                            }}>
                                                {opt}
                                                {isCorrect && <span style={{float:'right'}}>✅ Correct Answer</span>}
                                                {isWrongSelection && <span style={{float:'right'}}>❌ Your Answer</span>}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </main>
        </div>
    );
};

export default Quiz;