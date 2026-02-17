import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom'; // <--- Added 'Link' here

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [showSplash, setShowSplash] = useState(true);
    const navigate = useNavigate();

    // 1. Splash Screen Timer
    useEffect(() => {
        const timer = setTimeout(() => {
            setShowSplash(false);
        }, 2500); // Show logo for 2.5 seconds
        return () => clearTimeout(timer);
    }, []);

    // 2. Handle Login Submit
    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        try {
            // Connect to your Java Backend
            const response = await fetch('/api/users/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });

            if (response.ok) {
                const user = await response.json();

                // Check if account is active before letting them in!
                if (!user.active && user.role !== 'ADMIN') {
                    setError("Account pending approval. Please wait for Admin.");
                    return;
                }

                sessionStorage.setItem('user', JSON.stringify(user));

                // --- REDIRECT LOGIC ---
                if (user.role === 'ADMIN') {
                    navigate('/admin'); // <--- The Secret Entrance
                } else if (user.role === 'TEACHER') {
                    navigate('/teacher-dashboard');
                } else {
                    navigate('/select-course');
                }
                // ---------------------

            } else {
                setError('Invalid credentials');
            }
        } catch (err) {
            console.error(err);
            setError('Server is offline. Please start the Backend.');
        }
    };

    return (
        <>
            {/* Splash Screen Layer */}
            {showSplash && (
                <div id="logo-splash-screen" className="screen">
                    <img src="/cdaclogo.png" alt="C-DAC Logo" id="splash-logo" />
                </div>
            )}

            {/* Login Form Layer */}
            <div id="login-screen" className="screen" style={{ opacity: showSplash ? 0 : 1 }}>
                <div className={`login-container ${!showSplash ? 'visible' : ''}`}>
                    <h1>e-Prashikshan</h1>
                    <p>An All-in-One Utility Portal for C-DAC Students</p>

                    <form onSubmit={handleLogin} className="login-form">
                        <input
                            type="text"
                            placeholder="Username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        <div style={{ color: '#ffc107', marginBottom: '15px', fontWeight: 'bold' }}>
                            {error}
                        </div>

                        <button type="submit" className="login-btn">Login</button>
                    </form>

                    {/* --- NEW: REGISTER LINK --- */}
                    <div style={{marginTop: '20px', color: 'white', fontSize: '0.9em', textAlign: 'center'}}>
                        New here? <Link to="/register" style={{color: '#ffd700', fontWeight: 'bold', textDecoration:'none'}}>Create Account</Link>
                    </div>
                    {/* -------------------------- */}

                </div>
            </div>
        </>
    );
};

export default Login;