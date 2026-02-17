import React, { useEffect, useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';

const Dashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState({ firstName: 'Student', role: 'Student', visitStreak: 0 });

    // Real Stats State
    const [activeUserCount, setActiveUserCount] = useState(0);
    const [daysLeft, setDaysLeft] = useState(0);
    const [showConstructionModal, setShowConstructionModal] = useState(false);

    // Check if user is logged in
    useEffect(() => {
        const storedUser = sessionStorage.getItem('user');
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            document.title = `Dashboard - ${parsedUser.firstName} | e-Prashikshan`;
        } else {
            navigate('/');
        }
    }, [navigate]);

    // --- CALCULATE REAL DATA ---
    useEffect(() => {
        // 1. Calculate Days Remaining (Today -> Feb 4, 2026)
        const targetDate = new Date('2026-02-04');
        const today = new Date();

        // Calculate difference in milliseconds
        const diffTime = targetDate - today;

        // Convert to days (Math.ceil ensures partial days count as 1)
        const diffDays = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

        setDaysLeft(diffDays);

        // 2. Fetch Active User Count from Backend
        fetch('/api/users/stats/count')
            .then(res => res.json())
            .then(count => setActiveUserCount(count))
            .catch(err => console.error("Failed to load user count", err));

    }, []);

    const handleLogout = () => {
        sessionStorage.removeItem('user');
        navigate('/');
    };

    const handleComingSoon = () => {
        setShowConstructionModal(true);
    };

    return (
        <div className="lms-homepage-v7" style={{ display: 'flex', minHeight: '100vh', fontFamily: "'Segoe UI', sans-serif", background: '#f8fafc' }}>

            {/* INJECTED CSS */}
            <style>
                {`
                    .sidebar-container {
                        width: 80px; height: 100vh; background: white; border-right: 1px solid #e2e8f0;
                        display: flex; flex-direction: column; position: sticky; top: 0;
                        transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1); z-index: 50;
                        box-shadow: 4px 0 20px rgba(0,0,0,0.02); overflow: hidden;
                    }
                    .sidebar-container:hover { width: 260px; }
                    .sidebar-link {
                        display: flex; align-items: center; padding: 14px 24px; color: #64748b; 
                        text-decoration: none; font-weight: 600; white-space: nowrap; transition: all 0.2s;
                        border-left: 3px solid transparent; gap: 16px; 
                    }
                    .sidebar-link:hover { background: #f1f5f9; color: #0f172a; }
                    .sidebar-link.active { background: #eff6ff; color: #2563eb; border-left-color: #2563eb; }
                    .sidebar-text, .profile-text, .footer-text {
                        opacity: 0; transition: opacity 0.2s ease-in; pointer-events: none;
                    }
                    .sidebar-container:hover .sidebar-text,
                    .sidebar-container:hover .profile-text,
                    .sidebar-container:hover .footer-text { opacity: 1; transition-delay: 0.1s; }
                    .logout-btn {
                        width: 100%; background: transparent; color: #ef4444; border: none; padding: 14px 24px;
                        font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 16px;
                        white-space: nowrap; transition: all 0.2s; font-family: inherit; font-size: 1rem;
                    }
                    .logout-btn:hover { background: #fef2f2; color: #dc2626; }
                    .nav-icon { width: 24px; height: 24px; flex-shrink: 0; stroke-width: 2px; }
                    
                    /* Modal Styles */
                    .modal-backdrop {
                        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                        background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(4px);
                        display: flex; align-items: center; justify-content: center; z-index: 1000;
                    }
                    .modal-card {
                        background: white; width: 90%; max-width: 400px; padding: 40px;
                        border-radius: 24px; text-align: center; position: relative;
                        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
                    }
                `}
            </style>

            {/* --- 1. SIDEBAR --- */}
            <nav className="sidebar-container">
                <div style={{ padding: '20px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '15px', height: '80px', boxSizing: 'border-box' }}>
                    <div style={{
                        minWidth: '40px', height: '40px', background: '#2563eb', borderRadius: '10px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.2em', color: 'white',
                    }}>
                        {user?.firstName ? user.firstName[0].toUpperCase() : 'U'}
                    </div>
                    <div className="profile-text">
                        <div style={{ fontWeight: '700', color: '#1e293b', fontSize: '1em' }}>{user?.firstName}</div>
                        <div style={{ fontSize: '0.7em', color: '#64748b', textTransform:'uppercase', letterSpacing:'0.5px' }}>{user?.role}</div>
                    </div>
                </div>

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

                    {/* ✅ COMMUNITY LINK ADDED HERE */}
                    <Link to="/community" className={`sidebar-link ${location.pathname === '/community' ? 'active' : ''}`}>
                        <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        </svg>
                        <span className="sidebar-text">Community</span>
                    </Link>
                </div>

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

            {/* --- 2. MAIN CONTENT --- */}
            <main className="main-content-v7" style={{ flex: 1, padding: '30px', overflowY: 'auto' }}>
                <section className="hero-v6">
                    <div className="hero-left">
                        <h2>Welcome, {user.firstName}!</h2>
                        <p>Ready to learn something new today? Your journey continues here.</p>
                        <div className="hero-stats-v6">
                            <div className="stat-item-v6">
                                <span className="stat-value">{user.visitStreak || 1} <span className="stat-unit">days</span></span>
                                <span className="stat-label">Visit Streak</span>
                            </div>
                            <div className="stat-item-v6">
                                <span className="stat-value">{activeUserCount}</span>
                                <span className="stat-label">Active Users</span>
                            </div>
                        </div>
                    </div>
                    <div className="hero-right">
                        <div className="progress-chart">
                            <div style={{width:'100px', height:'100px', borderRadius:'50%', border:'5px solid #005a9c', display:'flex', alignItems:'center', justifyContent:'center', background: 'white'}}>
                                <div style={{textAlign:'center'}}>
                                    <span style={{fontWeight:'bold', fontSize:'1.4em', color: '#005a9c', display:'block', lineHeight:'1'}}>{daysLeft}</span>
                                    <span style={{fontSize:'0.7em', color:'#64748b'}}>Days Left</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="content-section-v6">
                    <h2 className="section-title-v6">Student Essentials</h2>
                    <div className="essentials-grid-v6">

                        {/* Attendance Card */}
                        <Link to="/attendance" className="essential-card-v6" style={{textDecoration:'none', color: 'inherit'}}>
                            <div className="card-icon-lms" style={{backgroundColor: '#e0f7fa'}}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#007bff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                            </div>
                            <h3>Attendance Predictor</h3>
                            <p>Forecast your attendance and plan your leaves with precision.</p>
                            <span style={{color: '#005a9c', fontWeight: 'bold'}}>Open Tool →</span>
                        </Link>

                        {/* Quiz Card */}
                        <Link to="/quiz" className="essential-card-v6" style={{textDecoration:'none', color: 'inherit'}}>
                            <div className="card-icon-lms" style={{backgroundColor: '#fff3e0'}}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ff9800" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 0 0-10 10c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.1.39-1.99 1.03-2.69a3.6 3.6 0 0 1 .1-2.64s.84-.27 2.75 1.02a9.58 9.58 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.4.1 2.64.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.73c0 .27.16.58.67.5A10 10 0 0 0 22 12a10 10 0 0 0-10-10z"/></svg>
                            </div>
                            <h3>CCEE Prepper</h3>
                            <p>Sharpen your skills with mock tests for the CCEE exams.</p>
                            <span style={{color: '#005a9c', fontWeight: 'bold'}}>Start Practice →</span>
                        </Link>

                        {/* Perks Card (Trigger Modal) */}
                        <div className="essential-card-v6" onClick={handleComingSoon} style={{cursor: 'pointer'}}>
                            <div className="card-icon-lms" style={{backgroundColor: '#e8eaf6'}}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3f51b5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 12 20 22 4 22 4 12"></polyline><rect x="2" y="7" width="20" height="5"></rect><line x1="12" y1="22" x2="12" y2="7"></line><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path></svg>
                            </div>
                            <h3>ForeverGrad Perks</h3>
                            <p>Access exclusive student benefits, subscriptions, and more.</p>
                            <span>Claim Benefits →</span>
                        </div>

                    </div>
                </section>
            </main>

            {/* --- 3. RIGHT SIDEBAR --- */}
            <aside className="right-sidebar" style={{ width: '300px', padding: '30px', borderLeft: '1px solid #e2e8f0', background: 'white' }}>
                <div className="sidebar-widget synopsis-widget">
                    <div className="widget-header">
                        <h3>Daily Synopsis</h3>
                    </div>
                    <p className="synopsis-preview">Today's key topics included Advanced Java concepts and an introduction to SQL joins.</p>
                    <button className="synopsis-button" onClick={handleComingSoon}>Read Full Synopsis</button>
                </div>

                <div className="sidebar-widget rank-rush-widget-v4">
                    <div className="widget-header">
                        <h3>Rank Rush</h3>
                        <div className="live-indicator"></div>
                    </div>
                    <p>Next Live Test: <strong>Web Technologies</strong> at 11:30 PM Today</p>
                    <button className="rank-rush-button" onClick={handleComingSoon}>Join Arena</button>
                </div>
            </aside>

            {/* --- 4. COMING SOON MODAL --- */}
            {showConstructionModal && (
                <div className="modal-backdrop" onClick={() => setShowConstructionModal(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => setShowConstructionModal(false)} style={{position: 'absolute', top:'20px', right:'20px', background:'none', border:'none', cursor:'pointer', fontSize: '1.2rem', color: '#94a3b8'}}>✕</button>
                        <div style={{background: '#f0fdf4', width:'80px', height:'80px', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 20px', fontSize: '2.5rem'}}>🚀</div>
                        <h2 style={{color: '#1e293b', margin: '0 0 10px 0', fontSize:'1.8em'}}>Coming Soon!</h2>
                        <p style={{color: '#64748b', lineHeight: '1.6', marginBottom:'30px'}}>
                            We are currently building this feature. <br/>
                            <strong>Daily Synopsis</strong> and <strong>Rank Rush</strong> will be available in the next major update of e-Prashikshan.
                        </p>
                        <div style={{display:'flex', justifyContent:'center', gap:'10px'}}>
                            <button onClick={() => setShowConstructionModal(false)} style={{background: '#1e293b', color: 'white', border: 'none', padding: '12px 30px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px'}}><span>🚧</span> Got it</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;