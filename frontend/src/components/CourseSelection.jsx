import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const CourseSelection = () => {
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);

    // Get user from session storage
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(sessionStorage.getItem('user') || '{}');
        } catch (e) { return {}; }
    });

    const [hoveredId, setHoveredId] = useState(null);
    const [registeredCourseId, setRegisteredCourseId] = useState(null);
    const [restrictionMessage, setRestrictionMessage] = useState(null);

    // 1. Initial Load: Fetch Courses & Identify User's Course
    useEffect(() => {
        // ✨ DYNAMIC TITLE ADDED
        document.title = "Select Your Course | e-Prashikshan";

        if (user && user.assignedCourse && user.assignedCourse.id) {
            setRegisteredCourseId(user.assignedCourse.id);
        }

        // Updated endpoint to match your UserController
        fetch('/api/users/courses')
            .then(res => res.json())
            .then(data => setCourses(data))
            .catch(err => console.error("Failed to load courses", err));
    }, [user]);

    // 2. Handle Selection with Restriction Logic
    const handleSelectCourse = (course) => {
        // Allow if it matches registered course OR if user is ADMIN/TEACHER (optional bypass)
        if (registeredCourseId && course.id === registeredCourseId) {
            const updatedUser = { ...user, assignedCourse: course };
            sessionStorage.setItem('user', JSON.stringify(updatedUser));
            navigate('/dashboard');
        } else {
            // Block access & show message
            setRestrictionMessage(`🚫 You are enrolled in ${user.assignedCourse ? user.assignedCourse.name : 'another course'}, not ${course.name}.`);
            // Scroll to the warning
            setTimeout(() => {
                const infoSection = document.getElementById('info-section');
                if(infoSection) infoSection.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        }
    };

    // Helper to get the right icon based on course name
    const getIconForCourse = (name) => {
        if (name.includes('DAC')) return '💻';
        if (name.includes('DAI')) return '🤖';
        if (name.includes('DBDA')) return '📊';
        if (name.includes('VLSI')) return '🔌';
        if (name.includes('DESD')) return '⚙️';
        if (name.includes('Mobile')) return '📱';
        if (name.includes('DITISS')) return '🎓';
        return '🎓';
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#f0f2f5',
            backgroundImage: 'radial-gradient(#e5e7eb 1px, transparent 1px)',
            backgroundSize: '20px 20px',
            padding: '40px 20px'
        }}>

            <h1 style={{
                color: '#374151',
                marginBottom: '40px',
                fontSize: '2.5rem',
                fontWeight: '700',
                textShadow: '0 2px 4px rgba(0,0,0,0.05)',
                textAlign: 'center'
            }}>
                Select Your Course
            </h1>

            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '30px',
                maxWidth: '1200px',
                width: '100%',
                marginBottom: '40px'
            }}>
                {courses.map(course => {
                    const isRegistered = course.id === registeredCourseId;
                    const isHovered = hoveredId === course.id;

                    return (
                        <div key={course.id} onClick={() => handleSelectCourse(course)}
                             onMouseEnter={() => setHoveredId(course.id)}
                             onMouseLeave={() => setHoveredId(null)}
                             style={{
                                 background: 'white',
                                 width: '220px',
                                 height: '180px',
                                 borderRadius: '16px',
                                 cursor: 'pointer',
                                 display: 'flex',
                                 flexDirection: 'column',
                                 alignItems: 'center',
                                 justifyContent: 'center',
                                 transition: 'all 0.3s ease',
                                 // Logic: Highlight registered course always. Dim others slightly unless hovered.
                                 border: isRegistered ? '3px solid #2563eb' : (isHovered ? '3px solid #005a9c' : '3px solid transparent'),
                                 boxShadow: isRegistered || isHovered ? '0 15px 30px rgba(0,90,156,0.15)' : '0 4px 6px rgba(0,0,0,0.05)',
                                 transform: isRegistered || isHovered ? 'translateY(-5px)' : 'none',
                                 opacity: isRegistered ? 1 : 0.7 // Subtle visual cue
                             }}
                        >
                            {isRegistered && (
                                <div style={{
                                    position: 'absolute', top: '10px', right: '10px',
                                    background: '#2563eb', color: 'white',
                                    padding: '2px 8px', borderRadius: '10px',
                                    fontSize: '0.7rem', fontWeight: 'bold'
                                }}>
                                    YOUR COURSE
                                </div>
                            )}

                            <div style={{fontSize: '4rem', marginBottom: '15px', lineHeight: '1'}}>
                                {getIconForCourse(course.name)}
                            </div>
                            <h2 style={{
                                color: isRegistered ? '#2563eb' : '#005a9c',
                                margin: 0,
                                fontSize: '1.4rem',
                                fontWeight: '700',
                                letterSpacing: '0.5px'
                            }}>
                                {course.name}
                            </h2>
                        </div>
                    );
                })}
            </div>

            {/* --- RESTRICTION MESSAGE --- */}
            {restrictionMessage && (
                <div style={{
                    padding: '15px 25px',
                    background: '#fee2e2',
                    color: '#991b1b',
                    borderRadius: '8px',
                    fontWeight: '600',
                    marginBottom: '30px',
                    border: '1px solid #fca5a5',
                    maxWidth: '600px',
                    textAlign: 'center',
                    animation: 'fadeIn 0.3s ease-in-out',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
                }}>
                    {restrictionMessage}
                </div>
            )}

            {/* --- TERMS & CONDITIONS / INFO SECTION --- */}
            <div id="info-section" style={{
                background: 'white',
                padding: '25px',
                borderRadius: '12px',
                maxWidth: '800px',
                width: '90%',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                textAlign: 'left',
                color: '#4b5563',
                border: '1px solid #e5e7eb'
            }}>
                <h4 style={{ margin: '0 0 10px 0', color: '#1f2937', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>ℹ️</span> Important Access Information
                </h4>
                <p style={{ lineHeight: '1.5', marginBottom: '10px', fontSize: '0.95rem' }}>
                    You can currently only access the dashboard for <strong>{user.assignedCourse ? user.assignedCourse.name : 'your registered course'}</strong>. This ensures your <strong>Attendance</strong> and <strong>Daily Synopsis</strong> are tracked accurately.
                </p>
                <p style={{ lineHeight: '1.5', fontSize: '0.95rem', color: '#005a9c', fontWeight: '500' }}>
                    🚀 <strong>Future Update:</strong> We plan to unlock the <strong>CCEE Prepper</strong> for all streams soon! This will allow you to attempt quizzes from other courses in a "Practice Mode" just for fun, without affecting your academic history.
                </p>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default CourseSelection;