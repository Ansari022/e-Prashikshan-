import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const [view, setView] = useState('dashboard');
    const [users, setUsers] = useState([]);
    const [pending, setPending] = useState([]);
    const [currentUser, setCurrentUser] = useState({ firstName: 'Admin' });
    const [searchTerm, setSearchTerm] = useState('');
    const [editingUser, setEditingUser] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = JSON.parse(sessionStorage.getItem('user'));
        if (storedUser) setCurrentUser(storedUser);
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        try {
            const [resPending, resAll] = await Promise.all([
                fetch('/api/users/pending'),
                fetch('/api/users/all')
            ]);
            setPending(await resPending.json());
            setUsers(await resAll.json());
        } catch (err) {
            console.error(err);
        }
    };

    const handleApprove = async (id) => {
        await fetch(`/api/users/approve/${id}`, { method: 'PUT' });
        fetchAllData();
    };

    const handleDelete = async (id) => {
        if (window.confirm("⚠️ Are you sure you want to delete this user?")) {
            await fetch(`/api/users/delete/${id}`, { method: 'DELETE' });
            fetchAllData();
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        await fetch(`/api/users/update/${editingUser.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(editingUser)
        });
        setEditingUser(null);
        fetchAllData();
    };

    const filteredUsers = users.filter(u =>
        u.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.username.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // --- ICONS ---
    const IconDashboard = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>;
    const IconUsers = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>;
    const IconLogout = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>;
    const IconCrown = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"></path></svg>;
    const IconSearch = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>;
    const IconClose = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;

    // --- STYLES ---
    const styles = {
        layout: { display: 'flex', minHeight: '100vh', background: '#f8fafc', fontFamily: "'Inter', sans-serif" },
        sidebar: { width: '260px', background: '#0f172a', padding: '30px 20px', display: 'flex', flexDirection: 'column', color: 'white' },
        brand: { fontSize: '1.2rem', fontWeight: '700', marginBottom: '50px', letterSpacing: '0.5px', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '10px' },
        navItem: { padding: '14px 16px', borderRadius: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.95rem', color: '#94a3b8', transition: '0.2s', marginBottom: '8px' },
        activeNav: { background: '#1e293b', color: '#38bdf8', fontWeight: '600' },

        main: { flex: 1, padding: '40px 50px', overflowY: 'auto' },
        header: { marginBottom: '40px' },
        title: { fontSize: '2rem', fontWeight: '800', color: '#0f172a', marginBottom: '5px' },
        subtitle: { color: '#64748b' },

        grid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '25px', marginBottom: '40px' },
        statCard: { background: 'white', padding: '25px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)' },
        statNum: { fontSize: '2.5rem', fontWeight: '800', color: '#0f172a', marginTop: '10px' },

        searchContainer: { display: 'flex', alignItems: 'center', background: 'white', padding: '12px 20px', borderRadius: '50px', border: '1px solid #e2e8f0', width: '300px', marginBottom: '25px' },
        searchInput: { border: 'none', outline: 'none', marginLeft: '10px', width: '100%', fontSize: '0.95rem', color: '#334155' },

        row: {
            background: 'white', padding: '15px 25px', borderRadius: '12px', marginBottom: '12px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            border: '1px solid #f1f5f9', boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
            transition: 'transform 0.2s', cursor: 'default'
        },
        badge: { padding: '5px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', display:'flex', alignItems:'center', gap:'5px' },
        btn: { border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem' },

        // --- NEW MODAL STYLES ---
        modalOverlay: { position: 'fixed', top:0, left:0, width:'100%', height:'100%', background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
        modalCard: { background: 'white', borderRadius: '24px', width: '450px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', overflow: 'hidden', animation: 'fadeIn 0.3s ease' },
        modalHeader: { padding: '25px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
        modalBody: { padding: '30px' },
        label: { display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#64748b', marginBottom: '8px' },
        input: { width: '100%', padding: '12px 15px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.95rem', color: '#1e293b', marginBottom: '20px', boxSizing: 'border-box', outline: 'none', transition: 'border 0.2s' },
        disabledInput: { background: '#f1f5f9', color: '#94a3b8', cursor: 'not-allowed' }
    };

    return (
        <div style={styles.layout}>
            <div style={styles.sidebar}>
                <div style={styles.brand}>🛡️ ADMIN PANEL</div>
                <div style={{...styles.navItem, ...(view==='dashboard' ? styles.activeNav : {})}} onClick={() => setView('dashboard')}>
                    <IconDashboard /> Dashboard
                </div>
                <div style={{...styles.navItem, ...(view==='users' ? styles.activeNav : {})}} onClick={() => setView('users')}>
                    <IconUsers /> User Management
                </div>
                <div style={{marginTop: 'auto', ...styles.navItem, color: '#ef4444', background:'rgba(239,68,68,0.05)'}} onClick={() => {sessionStorage.clear(); navigate('/')}}>
                    <IconLogout /> Logout
                </div>
            </div>

            <div style={styles.main}>
                <div style={styles.header}>
                    <h1 style={styles.title}>{view === 'dashboard' ? 'Overview' : 'All Users'}</h1>
                    <div style={styles.subtitle}>Welcome back, <b>{currentUser.firstName}</b>.</div>
                </div>

                {view === 'dashboard' && (
                    <>
                        <div style={styles.grid}>
                            <div style={styles.statCard}><div style={{color:'#64748b', fontWeight:'600'}}>Pending Approvals</div><div style={{...styles.statNum, color: pending.length>0?'#ef4444':'#10b981'}}>{pending.length}</div></div>
                            <div style={styles.statCard}><div style={{color:'#64748b', fontWeight:'600'}}>Total Students</div><div style={styles.statNum}>{users.filter(u=>u.role==='STUDENT').length}</div></div>
                            <div style={styles.statCard}><div style={{color:'#64748b', fontWeight:'600'}}>Total Teachers</div><div style={{...styles.statNum, color:'#3b82f6'}}>{users.filter(u=>u.role==='TEACHER').length}</div></div>
                        </div>

                        <h3 style={{color:'#334155', marginBottom:'15px'}}>🔴 Action Required</h3>
                        {pending.length === 0 ? <div style={{padding:'40px', background:'white', borderRadius:'12px', textAlign:'center', color:'#94a3b8', border:'1px dashed #cbd5e1'}}>All caught up! No pending requests.</div> :
                            pending.map(u => (
                                <div key={u.id} style={styles.row}>
                                    <div style={{display:'flex', alignItems:'center', gap:'15px'}}>
                                        <div style={{width:'40px', height:'40px', borderRadius:'10px', background:'#fee2e2', color:'#ef4444', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'bold'}}>{u.firstName[0]}</div>
                                        <div><div style={{fontWeight:'700', color:'#1e293b'}}>{u.firstName} {u.lastName}</div><div style={{fontSize:'0.85rem', color:'#64748b'}}>@{u.username} • {u.role}</div></div>
                                    </div>
                                    <button onClick={() => handleApprove(u.id)} style={{...styles.btn, background:'#10b981', color:'white'}}>Approve</button>
                                </div>
                            ))
                        }
                    </>
                )}

                {view === 'users' && (
                    <>
                        <div style={styles.searchContainer}><IconSearch /><input style={styles.searchInput} placeholder="Search users..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}/></div>
                        <div>
                            {filteredUsers.map(u => (
                                <div key={u.id} style={styles.row}>
                                    <div style={{display:'flex', alignItems:'center', gap:'15px', minWidth:'250px'}}>
                                        <div style={{width:'40px', height:'40px', borderRadius:'10px', background: u.role==='ADMIN'?'#fef3c7':(u.role==='TEACHER'?'#e0e7ff':'#f1f5f9'), color: u.role==='ADMIN'?'#d97706':(u.role==='TEACHER'?'#4338ca':'#64748b'), display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'bold'}}>{u.firstName[0]}</div>
                                        <div><div style={{fontWeight:'700', color:'#1e293b'}}>{u.firstName} {u.lastName}</div><div style={{fontSize:'0.85rem', color:'#64748b'}}>{u.email}</div></div>
                                    </div>
                                    {u.role === 'ADMIN' ? <span style={{...styles.badge, background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', color: 'white'}}><IconCrown /> ADMIN</span> : <span style={{...styles.badge, background: u.role==='TEACHER'?'#e0e7ff':'#f1f5f9', color: u.role==='TEACHER'?'#4338ca':'#475569'}}>{u.role}</span>}
                                    <div style={{display:'flex', gap:'10px'}}>
                                        <button onClick={() => setEditingUser(u)} style={{...styles.btn, background:'#f1f5f9', color:'#475569'}}>Edit</button>
                                        <button onClick={() => handleDelete(u.id)} style={{...styles.btn, background:'#fee2e2', color:'#ef4444'}}>Delete</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>

            {/* --- PREMIUM EDIT MODAL --- */}
            {editingUser && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modalCard}>
                        {/* 1. Modal Header with Identity */}
                        <div style={styles.modalHeader}>
                            <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
                                <div style={{width: '45px', height: '45px', borderRadius: '50%', background: '#3b82f6', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 'bold'}}>
                                    {editingUser.firstName[0]}
                                </div>
                                <div>
                                    <h3 style={{margin: 0, color: '#1e293b'}}>Edit Profile</h3>
                                    <span style={{fontSize: '0.85rem', color: '#64748b'}}>{editingUser.email}</span>
                                </div>
                            </div>
                            <button onClick={() => setEditingUser(null)} style={{background: 'none', border: 'none', cursor: 'pointer'}}><IconClose /></button>
                        </div>

                        {/* 2. Modal Form */}
                        <form onSubmit={handleUpdate} style={styles.modalBody}>
                            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px'}}>
                                <div>
                                    <label style={styles.label}>First Name</label>
                                    <input style={styles.input} value={editingUser.firstName} onChange={e => setEditingUser({...editingUser, firstName: e.target.value})} />
                                </div>
                                <div>
                                    <label style={styles.label}>Last Name</label>
                                    <input style={styles.input} value={editingUser.lastName} onChange={e => setEditingUser({...editingUser, lastName: e.target.value})} />
                                </div>
                            </div>

                            <label style={styles.label}>Username (Read-Only)</label>
                            <input style={{...styles.input, ...styles.disabledInput}} value={editingUser.username} readOnly />

                            <label style={styles.label}>Assign Role</label>
                            <select style={{...styles.input, cursor: 'pointer', background: '#fff'}} value={editingUser.role} onChange={e => setEditingUser({...editingUser, role: e.target.value})}>
                                <option value="STUDENT">Student</option>
                                <option value="TEACHER">Teacher</option>
                                <option value="ADMIN">Admin (Full Access)</option>
                            </select>

                            <div style={{display: 'flex', gap: '15px', marginTop: '10px'}}>
                                <button type="submit" style={{...styles.btn, flex: 1, background: '#3b82f6', color: 'white', padding: '14px', fontSize: '1rem'}}>Save Changes</button>
                                <button type="button" onClick={() => setEditingUser(null)} style={{...styles.btn, flex: 1, background: '#f1f5f9', color: '#64748b', padding: '14px', fontSize: '1rem'}}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;