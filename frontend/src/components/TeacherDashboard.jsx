import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// --- HELPER: Renders the correct button or badge based on status ---
const renderTopicStatus = (topic, handleGenerate) => {
    const status = topic.status || 'NEW';

    if (status === 'LIVE') {
        return (
            <span style={{
                background: '#dcfce7', color: '#166534', padding: '6px 12px',
                borderRadius: '20px', fontSize: '0.85em', fontWeight: 'bold',
                display: 'flex', alignItems: 'center', gap: '5px'
            }}>
                ✅ Up & Running
            </span>
        );
    }

    if (status === 'PENDING') {
        return (
            <span style={{
                background: '#f3f4f6', color: '#4b5563', padding: '6px 12px',
                borderRadius: '20px', fontSize: '0.85em', fontWeight: 'bold',
                display: 'flex', alignItems: 'center', gap: '5px', border: '1px solid #e5e7eb'
            }}>
                ⏳ Setting up...
            </span>
        );
    }

    // Default: NEW (Show Generate Button)
    return (
        <button
            onClick={() => handleGenerate(topic)}
            style={{
                background: '#8b5cf6', color: 'white', border: 'none',
                padding: '8px 16px', borderRadius: '6px', cursor: 'pointer',
                fontWeight: '600', fontSize: '0.85em', display: 'flex', alignItems: 'center', gap: '5px',
                transition: 'background 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = '#7c3aed'}
            onMouseOut={(e) => e.currentTarget.style.background = '#8b5cf6'}
        >
            ✨ Generate Quiz
        </button>
    );
};

const TeacherDashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(JSON.parse(sessionStorage.getItem('user') || '{}'));

    // ✨ STATE FOR COURSE SWITCHING
    const [allCourses, setAllCourses] = useState([]);
    const [myCourse, setMyCourse] = useState(null); // The currently selected course

    // Data State
    const [modules, setModules] = useState([]);
    const [selectedModule, setSelectedModule] = useState(null);
    const [topics, setTopics] = useState([]);

    // Form State
    const [newModuleName, setNewModuleName] = useState('');
    const [newTopicName, setNewTopicName] = useState('');
    const [showModuleForm, setShowModuleForm] = useState(false);

    // 1. Load Initial Data
    useEffect(() => {
        if (user.role !== 'TEACHER') { navigate('/'); return; }

        // Fetch All Courses for the Dropdown
        fetch('/api/users/courses')
            .then(res => res.json())
            .then(data => {
                setAllCourses(data);
                // Default to assigned course, otherwise pick the first one
                if (user.assignedCourse) {
                    const match = data.find(c => c.id === user.assignedCourse.id);
                    setMyCourse(match || user.assignedCourse);
                } else if (data.length > 0) {
                    setMyCourse(data[0]);
                }
            })
            .catch(err => console.error("Failed to load courses", err));

    }, [user, navigate]);

    // 2. Watch for Course Change -> Fetch Modules
    useEffect(() => {
        if (myCourse) {
            fetchModules(myCourse.id);
            setSelectedModule(null); // Reset selection
            setTopics([]);
        }
    }, [myCourse]);

    // 3. Fetch Helpers
    const fetchModules = async (courseId) => {
        try {
            const res = await fetch(`/api/content/modules/${courseId}`);
            const data = await res.json();
            setModules(data);
        } catch (e) { console.error("Error fetching modules", e); }
    };

    const fetchTopics = async (moduleId) => {
        try {
            const res = await fetch(`/api/content/topics/${moduleId}`);
            const data = await res.json();
            setTopics(data);
        } catch (e) { console.error("Error fetching topics", e); }
    };

    const handleModuleClick = (module) => {
        setSelectedModule(module);
        fetchTopics(module.id);
        setNewTopicName('');
    };

    // 4. Action Handlers (Add/Delete/Generate)
    const handleAddModule = async () => {
        if (!newModuleName || !myCourse) return;
        await fetch('/api/content/modules/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: newModuleName, courseId: myCourse.id })
        });
        setNewModuleName('');
        setShowModuleForm(false);
        fetchModules(myCourse.id);
    };

    const handleAddTopic = async () => {
        if (!newTopicName || !selectedModule) return;

        // This call adds the topic AND triggers the backend AI generation automatically
        await fetch('/api/content/topics/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: newTopicName, moduleId: selectedModule.id })
        });

        setNewTopicName('');
        fetchTopics(selectedModule.id); // Refresh to see the new topic (status will be PENDING or NEW)
    };

    const handleGenerateQuiz = async (topic) => {
        const keywords = prompt(`Enter key concepts for '${topic.name}' (optional):\n(e.g., '2D arrays, memory allocation, edge cases')`);
        if (keywords === null) return;

        try {
            const url = `/api/admin/quiz/generate?topicId=${topic.id}&keywords=${encodeURIComponent(keywords || '')}`;
            const response = await fetch(url, { method: 'POST' });

            if (response.ok) {
                // Optimistic Update
                const updatedTopics = topics.map(t =>
                    t.id === topic.id ? { ...t, status: 'PENDING' } : t
                );
                setTopics(updatedTopics);
            } else {
                const text = await response.text();
                alert("❌ Error queuing request: " + text);
            }
        } catch (err) {
            console.error(err);
            alert("❌ Network Error. Is the backend running?");
        }
    };

    const handleDeleteModule = async (e, id) => {
        e.stopPropagation();
        if (!window.confirm("Are you sure? This will delete all topics inside this module.")) return;
        await fetch(`/api/content/modules/${id}`, { method: 'DELETE' });
        if (selectedModule?.id === id) {
            setSelectedModule(null);
            setTopics([]);
        }
        fetchModules(myCourse.id);
    };

    const handleDeleteTopic = async (id) => {
        if (!window.confirm("Delete this topic?")) return;
        await fetch(`/api/content/topics/${id}`, { method: 'DELETE' });
        fetchTopics(selectedModule.id);
    };

    const handleLogout = () => {
        sessionStorage.removeItem('user');
        navigate('/');
    };

    return (
        <div style={{minHeight: '100vh', background: '#f3f4f6', display: 'flex', fontFamily: "'Segoe UI', sans-serif"}}>

            {/* --- LEFT SIDEBAR --- */}
            <nav style={{width: '280px', background: '#1f2937', color: 'white', padding: '30px', display: 'flex', flexDirection: 'column'}}>

                {/* Profile Block */}
                <div style={{marginBottom: '40px', display:'flex', alignItems:'center', gap:'15px', paddingBottom:'20px', borderBottom:'1px solid #374151'}}>
                    <div style={{width:'45px', height:'45px', background: 'linear-gradient(135deg, #3b82f6, #2563eb)', borderRadius:'12px', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'bold', fontSize:'1.2em', boxShadow:'0 4px 6px rgba(0,0,0,0.2)'}}>
                        {user.firstName ? user.firstName[0].toUpperCase() : 'T'}
                    </div>
                    <div>
                        <div style={{fontWeight:'700', fontSize:'1.05em', letterSpacing:'0.5px'}}>{user.firstName}</div>
                        <div style={{fontSize:'0.75em', color:'#9ca3af', marginTop:'4px', textTransform:'uppercase', letterSpacing:'1px'}}>Teacher Access</div>
                    </div>
                </div>

                {/* Course Selector */}
                <div style={{flex: 1}}>
                    <div style={{color:'#9ca3af', fontSize:'0.75em', fontWeight:'bold', marginBottom:'12px', letterSpacing:'1.2px', textTransform:'uppercase'}}>
                        Select Course
                    </div>

                    <select
                        value={myCourse?.id || ''}
                        onChange={(e) => {
                            const selectedId = Number(e.target.value);
                            const course = allCourses.find(c => c.id === selectedId);
                            setMyCourse(course);
                        }}
                        style={{
                            width: '100%', padding: '12px', background: '#374151', color: 'white',
                            border: '1px solid #4b5563', borderRadius: '8px', fontWeight: '600', cursor: 'pointer',
                            outline: 'none', fontSize: '0.95em', appearance: 'none',
                            backgroundImage: `url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23FFFFFF%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")`,
                            backgroundRepeat: 'no-repeat', backgroundPosition: 'right 15px top 50%', backgroundSize: '10px'
                        }}
                    >
                        <option value="" disabled>Choose a stream...</option>
                        {allCourses.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>

                    <p style={{marginTop:'15px', fontSize:'0.85em', color:'#9ca3af', lineHeight:'1.5'}}>
                        You are editing content for <strong>{myCourse?.name}</strong>.
                    </p>

                    {/* ✅ COMMUNITY BUTTON ADDED HERE */}
                    <button
                        onClick={() => navigate('/community')}
                        style={{
                            width: '100%', marginTop: '20px', padding: '12px', background: '#4b5563', color: 'white',
                            border: '1px solid #6b7280', borderRadius: '8px', cursor: 'pointer', fontWeight: '600',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', fontSize: '0.95em',
                            transition: 'background 0.2s'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.background = '#6b7280'}
                        onMouseOut={(e) => e.currentTarget.style.background = '#4b5563'}
                    >
                        <span>💬</span> Community Forum
                    </button>
                </div>

                <button onClick={handleLogout} style={{
                    width: '100%', background:'#ef4444', border:'none', color:'white',
                    padding:'12px', borderRadius:'8px', cursor:'pointer', fontWeight:'600',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                    transition: 'background 0.2s'
                }}
                        onMouseOver={(e) => e.currentTarget.style.background = '#dc2626'}
                        onMouseOut={(e) => e.currentTarget.style.background = '#ef4444'}
                >
                    <span>🚪</span> Logout
                </button>
            </nav>

            {/* --- MAIN CONTENT --- */}
            <main style={{flex: 1, padding: '40px', overflowY: 'auto'}}>
                <div style={{marginBottom:'30px'}}>
                    <h1 style={{color: '#111827', margin: '0 0 10px 0', fontSize: '2em'}}>Curriculum Manager</h1>
                    <p style={{color: '#6b7280', fontSize: '1.1em'}}>
                        Manage modules and topics for <span style={{fontWeight:'bold', color:'#2563eb'}}>{myCourse?.name || '...'}</span>
                    </p>
                </div>

                <div style={{display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '30px'}}>

                    {/* COL 1: MODULES LIST */}
                    <div style={{background:'white', padding:'25px', borderRadius:'16px', boxShadow:'0 4px 6px -1px rgba(0,0,0,0.05)', height: 'fit-content'}}>
                        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px'}}>
                            <h2 style={{margin:0, fontSize:'1.3em', color:'#374151'}}>Modules</h2>
                            <button onClick={() => setShowModuleForm(!showModuleForm)} style={{background: showModuleForm ? '#ef4444' : '#2563eb', color:'white', border:'none', padding:'8px 16px', borderRadius:'8px', cursor:'pointer', fontSize:'0.9em', fontWeight:'600'}}>
                                {showModuleForm ? 'Cancel' : '+ New'}
                            </button>
                        </div>

                        {showModuleForm && (
                            <div style={{marginBottom:'20px', padding:'15px', background:'#eff6ff', borderRadius:'12px', border:'1px solid #bfdbfe'}}>
                                <input type="text" placeholder="e.g. Adv Java" value={newModuleName} onChange={(e) => setNewModuleName(e.target.value)} style={{width:'100%', padding:'10px', marginBottom:'10px', borderRadius:'6px', border:'1px solid #cbd5e1', outline:'none', boxSizing:'border-box'}} />
                                <button onClick={handleAddModule} style={{width:'100%', background:'#2563eb', color:'white', border:'none', padding:'10px', borderRadius:'6px', cursor:'pointer', fontWeight:'bold'}}>Create Module</button>
                            </div>
                        )}

                        <div style={{display:'flex', flexDirection:'column', gap:'10px'}}>
                            {modules.length === 0 ? <p style={{color:'#9ca3af', fontStyle:'italic', textAlign:'center', marginTop:'20px'}}>No modules found.</p> :
                                modules.map(mod => (
                                    <div key={mod.id} onClick={() => handleModuleClick(mod)}
                                         style={{
                                             padding:'16px', borderRadius:'10px', cursor:'pointer', fontWeight:'600', transition:'all 0.2s',
                                             background: selectedModule?.id === mod.id ? '#eff6ff' : '#ffffff',
                                             border: selectedModule?.id === mod.id ? '2px solid #2563eb' : '1px solid #e5e7eb',
                                             color: selectedModule?.id === mod.id ? '#1e40af' : '#374151',
                                             display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                             boxShadow: selectedModule?.id === mod.id ? '0 4px 6px -1px rgba(37, 99, 235, 0.1)' : 'none'
                                         }}>
                                        <span>{mod.name}</span>
                                        <button onClick={(e) => handleDeleteModule(e, mod.id)} style={{background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2em', opacity: 0.5, padding:'5px'}} title="Delete Module">🗑️</button>
                                    </div>
                                ))}
                        </div>
                    </div>

                    {/* COL 2: TOPICS LIST */}
                    <div style={{background:'white', padding:'30px', borderRadius:'16px', boxShadow:'0 4px 6px -1px rgba(0,0,0,0.05)', minHeight:'500px'}}>
                        {!selectedModule ? (
                            <div style={{height:'100%', display:'flex', alignItems:'center', justifyContent:'center', color:'#9ca3af', flexDirection:'column'}}>
                                <div style={{fontSize:'4em', marginBottom:'20px', opacity:0.3}}>👈</div>
                                <p style={{fontSize:'1.1em'}}>Select a Module from the left to view or add topics.</p>
                            </div>
                        ) : (
                            <>
                                <div style={{borderBottom:'2px solid #f3f4f6', paddingBottom:'20px', marginBottom:'25px'}}>
                                    <h2 style={{margin:0, fontSize:'1.5em', color:'#111827'}}>
                                        <span style={{color:'#2563eb'}}>{selectedModule.name}</span> Topics
                                    </h2>
                                    <p style={{margin:'5px 0 0 0', color:'#6b7280', fontSize:'0.9em'}}>Manage quizzes and content for this module.</p>
                                </div>

                                <div style={{display:'flex', gap:'12px', marginBottom:'30px'}}>
                                    <input type="text" placeholder="Enter new topic name..." value={newTopicName} onChange={(e) => setNewTopicName(e.target.value)} style={{flex:1, padding:'12px', borderRadius:'8px', border:'1px solid #d1d5db', outline:'none', fontSize:'1em'}} />
                                    <button onClick={handleAddTopic} style={{background:'#10b981', color:'white', border:'none', padding:'0 25px', borderRadius:'8px', cursor:'pointer', fontWeight:'bold', fontSize:'1em'}}>Add Topic</button>
                                </div>

                                <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
                                    {topics.length === 0 ? <p style={{color:'#9ca3af', textAlign:'center', marginTop:'30px'}}>No topics added yet.</p> : topics.map(topic => (
                                        <div key={topic.id} style={{
                                            background:'#f8fafc', padding:'18px', borderRadius:'12px', border:'1px solid #e2e8f0',
                                            display:'flex', justifyContent:'space-between', alignItems:'center', transition:'transform 0.2s'
                                        }}
                                             onMouseOver={(e) => e.currentTarget.style.transform = 'translateX(5px)'}
                                             onMouseOut={(e) => e.currentTarget.style.transform = 'translateX(0)'}
                                        >
                                            <div style={{display:'flex', alignItems:'center', gap:'12px'}}>
                                                <span style={{background:'#e0e7ff', color:'#3730a3', padding:'4px 8px', borderRadius:'6px', fontSize:'0.8em', fontWeight:'bold'}}>#</span>
                                                <span style={{fontWeight:'600', color:'#1f2937', fontSize:'1.05em'}}>{topic.name}</span>
                                            </div>

                                            <div style={{display:'flex', gap:'15px', alignItems: 'center'}}>
                                                {renderTopicStatus(topic, handleGenerateQuiz)}
                                                <button
                                                    onClick={() => handleDeleteTopic(topic.id)}
                                                    style={{background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '8px', padding:'8px 12px', cursor: 'pointer', fontWeight: 'bold'}}
                                                    title="Delete Topic"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>

                </div>
            </main>
        </div>
    );
};

export default TeacherDashboard;