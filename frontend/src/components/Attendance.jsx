import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Attendance = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // --- SIDEBAR USER STATE ---
    const [user, setUser] = useState(() => {
        try {
            const stored = sessionStorage.getItem('user');
            return stored ? JSON.parse(stored) : null;
        } catch(e) { return null; }
    });

    useEffect(() => {
        if (!user) { navigate('/'); }
        // ✨ DYNAMIC TITLE
        document.title = "Attendance Predictor | e-Prashikshan";
    }, [user, navigate]);

    const handleLogout = () => {
        sessionStorage.removeItem('user');
        navigate('/');
    };

    // ==========================================
    // ⚙️ CORE LOGIC (UNCHANGED)
    // ==========================================
    const COURSE_START_DATE = new Date('2025-08-25T00:00:00');
    const COURSE_DURATION_MONTHS = 6;
    const HOLIDAYS = [
        '2025-10-02', '2025-10-22', '2025-11-10', '2025-11-11',
        '2025-11-12', '2025-11-13', '2025-11-24', '2025-12-25',
        '2026-01-26', '2026-02-24'
    ];
    const BUFFER_DAYS = 5;

    const [days, setDays] = useState([]);
    const [stats, setStats] = useState({ percentage: 100, status: 'safe', message: '' });
    const [detailedStats, setDetailedStats] = useState({ total: 0, attended: 0, missed: 0, bufferLeft: 0 });

    useEffect(() => {
        const startDate = new Date(COURSE_START_DATE);
        const endDate = new Date(startDate);
        endDate.setMonth(startDate.getMonth() + COURSE_DURATION_MONTHS);

        let currentDate = new Date(startDate);
        let workingDays = [];
        let dayIndex = 0;

        while (currentDate <= endDate) {
            const dayOfWeek = currentDate.getDay();
            const dateString = currentDate.toISOString().split('T')[0];

            if (dayOfWeek !== 0 && dayOfWeek !== 6 && !HOLIDAYS.includes(dateString)) {
                workingDays.push({
                    id: dayIndex++,
                    date: new Date(currentDate),
                    sessions: { m_lec: true, m_lab: true, a_lec: true, a_lab: true }
                });
            }
            currentDate.setDate(currentDate.getDate() + 1);
        }
        workingDays = workingDays.slice(0, workingDays.length - BUFFER_DAYS);
        setDays(workingDays);
    }, []);

    useEffect(() => {
        if (days.length === 0) return;

        let totalSessions = days.length * 4;
        let attended = 0;

        days.forEach(day => {
            if (day.sessions.m_lec) attended++;
            if (day.sessions.m_lab) attended++;
            if (day.sessions.a_lec) attended++;
            if (day.sessions.a_lab) attended++;
        });

        const pct = (attended / totalSessions) * 100;
        const missed = totalSessions - attended;
        const minimumRequired = Math.ceil(totalSessions * 0.75);
        const maxAllowedMisses = totalSessions - minimumRequired;
        const bufferLeft = Math.max(0, maxAllowedMisses - missed);

        let status = 'safe';
        let msg = `You are in the Safe Zone.`;
        if (pct < 75) {
            status = 'danger';
            msg = '⚠️ CRITICAL: You are below 75%! Do not miss any more classes.';
        } else if (pct < 80) {
            status = 'warning';
            msg = '⚠️ CAUTION: You are nearing the 75% threshold.';
        }

        setStats({ percentage: pct.toFixed(2), status, message: msg });
        setDetailedStats({ total: totalSessions, attended, missed, bufferLeft });

    }, [days]);

    const toggleSession = (dayId, sessionKey) => {
        setDays(prevDays => prevDays.map(day => {
            if (day.id === dayId) {
                return { ...day, sessions: { ...day.sessions, [sessionKey]: !day.sessions[sessionKey] } };
            }
            return day;
        }));
    };

    const toggleEntireDay = (dayId) => {
        setDays(prevDays => prevDays.map(day => {
            if (day.id === dayId) {
                const s = day.sessions;
                const areAllPresent = s.m_lec && s.m_lab && s.a_lec && s.a_lab;
                const newState = !areAllPresent;
                return { ...day, sessions: { m_lec: newState, m_lab: newState, a_lec: newState, a_lab: newState } };
            }
            return day;
        }));
    };

    // --- THEME ---
    const getThemeColor = () => {
        if (stats.status === 'safe') return { bg: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', shadow: 'rgba(16, 185, 129, 0.4)', text: '#059669' };
        if (stats.status === 'warning') return { bg: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', shadow: 'rgba(245, 158, 11, 0.4)', text: '#d97706' };
        return { bg: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)', shadow: 'rgba(239, 68, 68, 0.4)', text: '#b91c1c' };
    };
    const theme = getThemeColor();

    return (
        <div style={{ display: 'flex', minHeight: '100vh', fontFamily: "'Segoe UI', sans-serif", background: '#f8fafc' }}>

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
                        padding: 14px 24px; /* Consistent Padding */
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

            {/* ========================================== */}
            {/* 📄 MAIN CONTENT */}
            {/* ========================================== */}
            <main style={{ flex: 1, padding: '40px', overflowY: 'auto' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

                    {/* HEADER */}
                    <div style={{ marginBottom: '30px' }}>
                        <h1 style={{ margin: 0, fontSize: '2em', color: '#1e293b', fontWeight: '700' }}>Attendance Predictor</h1>
                        <p style={{ margin: '5px 0 0 0', color: '#64748b' }}>Plan your leaves wisely. Maintain above 75%.</p>
                    </div>

                    {/* HERO STATS CARD */}
                    <div style={{
                        background: theme.bg, borderRadius: '16px', padding: '30px',
                        color: 'white', textAlign: 'center', marginBottom: '25px',
                        boxShadow: `0 10px 25px -5px ${theme.shadow}`, position: 'relative', overflow: 'hidden'
                    }}>
                        <h2 style={{ margin: 0, fontSize: '1em', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.9 }}>Projected Percentage</h2>
                        <div style={{ fontSize: '4.5em', fontWeight: '800', margin: '5px 0', lineHeight: 1 }}>
                            {stats.percentage}<span style={{fontSize: '0.5em'}}>%</span>
                        </div>
                        <p style={{ fontSize: '1.1em', fontWeight: '500', opacity: 0.95, margin: 0 }}>{stats.message}</p>
                    </div>

                    {/* DETAILED STATS GRID */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                        <StatCard label="Total Sessions" value={detailedStats.total}
                                  icon={<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>}
                        />
                        <StatCard label="Attended" value={detailedStats.attended} color="#10b981"
                                  icon={<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>}
                        />
                        <StatCard label="Missed" value={detailedStats.missed} color={detailedStats.missed > 0 ? '#ef4444' : '#64748b'}
                                  icon={<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={detailedStats.missed > 0 ? '#ef4444' : '#64748b'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>}
                        />
                        <StatCard label="Safe Buffer (Sessions)" value={detailedStats.bufferLeft} color={theme.text} tooltip="How many more you can miss"
                                  icon={<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={theme.text} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>}
                        />
                    </div>

                    <h3 style={{ color: '#334155', marginBottom: '20px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>Calendar View</h3>

                    {/* CALENDAR GRID */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
                        {days.map(day => {
                            const allPresent = day.sessions.m_lec && day.sessions.m_lab && day.sessions.a_lec && day.sessions.a_lab;
                            const allAbsent = !day.sessions.m_lec && !day.sessions.m_lab && !day.sessions.a_lec && !day.sessions.a_lab;

                            return (
                                <div key={day.id} className="day-card" style={{
                                    background: 'white', borderRadius: '12px', padding: '20px',
                                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: allAbsent ? '2px solid #fecaca' : '1px solid #e2e8f0',
                                    transition: 'all 0.2s ease'
                                }}>
                                    <div style={{
                                        borderBottom: '2px solid #f1f5f9', paddingBottom: '12px', marginBottom: '15px',
                                        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                                    }}>
                                        <div>
                                        <span style={{ fontWeight: '700', color: '#334155', fontSize: '1.1em', display:'block' }}>
                                            {day.date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                                        </span>
                                            <span style={{ fontSize: '0.8em', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase' }}>
                                            {day.date.toLocaleDateString('en-US', { weekday: 'short' })}
                                        </span>
                                        </div>
                                        <button
                                            onClick={() => toggleEntireDay(day.id)}
                                            title={allPresent ? "Mark entire day absent" : "Mark entire day present"}
                                            style={{
                                                background: allPresent ? '#dcfce7' : '#fee2e2',
                                                color: allPresent ? '#166534' : '#991b1b',
                                                border: 'none', padding: '6px 12px', borderRadius: '20px',
                                                fontSize: '0.75em', fontWeight: '700', cursor: 'pointer',
                                                transition: 'transform 0.2s'
                                            }}
                                            onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'}
                                            onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                                        >
                                            {allPresent ? '✅ All Present' : (allAbsent ? '❌ All Absent' : '⚠️ Partial')}
                                        </button>
                                    </div>

                                    <div style={{ display: 'flex', gap: '15px' }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontSize: '0.75em', textTransform: 'uppercase', color: '#64748b', fontWeight: 'bold', marginBottom: '8px' }}>Morning</div>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                <label style={checkboxLabelStyle}>
                                                    <input type="checkbox" checked={day.sessions.m_lec} onChange={() => toggleSession(day.id, 'm_lec')} style={checkboxStyle} /> <span>Lec</span>
                                                </label>
                                                <label style={checkboxLabelStyle}>
                                                    <input type="checkbox" checked={day.sessions.m_lab} onChange={() => toggleSession(day.id, 'm_lab')} style={checkboxStyle} /> <span>Lab</span>
                                                </label>
                                            </div>
                                        </div>
                                        <div style={{ width: '1px', background: '#f1f5f9' }}></div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontSize: '0.75em', textTransform: 'uppercase', color: '#64748b', fontWeight: 'bold', marginBottom: '8px' }}>Afternoon</div>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                <label style={checkboxLabelStyle}>
                                                    <input type="checkbox" checked={day.sessions.a_lec} onChange={() => toggleSession(day.id, 'a_lec')} style={checkboxStyle} /> <span>Lec</span>
                                                </label>
                                                <label style={checkboxLabelStyle}>
                                                    <input type="checkbox" checked={day.sessions.a_lab} onChange={() => toggleSession(day.id, 'a_lab')} style={checkboxStyle} /> <span>Lab</span>
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )})}
                    </div>
                </div>
            </main>
        </div>
    );
};

// --- Helper Components & Styles ---
const StatCard = ({ label, value, icon, color = '#334155', tooltip }) => (
    <div title={tooltip} style={{ background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '15px' }}>
        <div style={{ opacity: 0.8 }}>{icon}</div>
        <div>
            <div style={{ fontSize: '1.5em', fontWeight: '800', color: color, lineHeight: 1 }}>{value}</div>
            <div style={{ fontSize: '0.85em', color: '#64748b', fontWeight: '600', marginTop: '4px' }}>{label}</div>
        </div>
    </div>
);

const checkboxLabelStyle = { display: 'flex', alignItems: 'center', cursor: 'pointer', fontSize: '0.9em', color: '#334155', userSelect: 'none' };
const checkboxStyle = { accentColor: '#0f172a', width: '16px', height: '16px', marginRight: '8px', cursor: 'pointer' };

export default Attendance;