import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    const navigate = useNavigate();

    // Form State
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        firstName: '',
        lastName: '',
        email: '',
        role: 'STUDENT',
        courseId: ''
    });

    const [courses, setCourses] = useState([]);
    const [serverError, setServerError] = useState('');
    const [success, setSuccess] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});

    // 1. Fetch Courses
    useEffect(() => {
        fetch('/api/users/courses')
            .then(res => res.json())
            .then(data => setCourses(data))
            .catch(err => console.error("Failed to load courses", err));
    }, []);

    // --- 2. STRICTER VALIDATION LOGIC ---
    const validateField = (name, value) => {
        let error = "";
        const nameRegex = /^[a-zA-Z]+$/;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const usernameRegex = /^[a-zA-Z0-9._]+$/;

        switch (name) {
            case "firstName":
                if (!value) error = "Required";
                else if (value.length < 2) error = "Min 2 chars";
                else if (!nameRegex.test(value)) error = "Letters only";
                break;
            case "lastName":
                if (!value) error = "Required";
                else if (value.length < 2) error = "Min 2 chars";
                else if (!nameRegex.test(value)) error = "Letters only";
                break;
            case "username":
                if (!value) error = "Required";
                else if (value.length < 4) error = "Min 4 chars";
                else if (value.length > 20) error = "Max 20 chars";
                else if (!usernameRegex.test(value)) error = "No special chars";
                break;
            case "email":
                if (!value) error = "Required";
                else if (!emailRegex.test(value)) error = "Invalid email";
                break;
            case "password":
                if (!value) error = "Required";
                else if (value.length < 6) error = "Min 6 chars";
                break;
            case "courseId":
                if (formData.role === 'STUDENT' && !value) error = "Please select a course";
                break;
            default:
                break;
        }
        return error;
    };

    // --- 3. EVENT HANDLERS ---
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });

        // Clear error immediately when user types
        if (fieldErrors[name]) {
            setFieldErrors({ ...fieldErrors, [name]: "" });
        }
    };

    const handleBlur = (e) => {
        const { name, value } = e.target;
        const error = validateField(name, value);
        setFieldErrors(prev => ({ ...prev, [name]: error }));
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setServerError('');

        // Validate all fields before submitting
        const inputs = ['firstName', 'lastName', 'email', 'username', 'password'];
        if (formData.role === 'STUDENT') inputs.push('courseId');

        let isValid = true;
        let newErrors = {};

        inputs.forEach(field => {
            const error = validateField(field, formData[field]);
            if (error) {
                newErrors[field] = error;
                isValid = false;
            }
        });

        if (!isValid) {
            setFieldErrors(newErrors);
            return;
        }

        const payload = {
            ...formData,
            assignedCourse: formData.courseId ? { id: formData.courseId } : null
        };

        try {
            const response = await fetch('/api/users/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                setSuccess(true);
            } else {
                const text = await response.text();
                setServerError(text || "Registration failed.");
            }
        } catch (err) {
            setServerError("Server is offline. Check backend.");
        }
    };

    // --- 4. STYLES (Improved Layout) ---
    const styles = {
        container: {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            padding: '20px'
        },
        card: {
            background: 'rgba(255, 255, 255, 0.15)',
            backdropFilter: 'blur(12px)',
            padding: '40px 50px',
            borderRadius: '20px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            maxWidth: '480px',
            width: '100%',
            textAlign: 'center',
            color: 'white'
        },
        inputGroup: {
            marginBottom: '20px', // More space between rows
            textAlign: 'left',
            position: 'relative' // Needed for absolute error positioning
        },
        row: {
            display: 'flex',
            gap: '15px'
        },
        label: {
            display: 'block',
            marginBottom: '6px',
            fontSize: '0.9rem',
            fontWeight: '600',
            color: 'rgba(255, 255, 255, 0.9)',
            marginLeft: '4px'
        },
        input: (hasError) => ({
            width: '100%',
            padding: '12px 15px',
            borderRadius: '10px',
            border: hasError ? '2px solid #ff6b6b' : '1px solid rgba(255, 255, 255, 0.3)',
            background: 'rgba(255, 255, 255, 0.9)',
            fontSize: '1rem',
            color: '#1f2937',
            outline: 'none',
            transition: 'all 0.2s ease',
            boxSizing: 'border-box'
        }),
        errorMsg: {
            position: 'absolute',
            bottom: '-18px', // Floats just below the input
            left: '4px',
            color: '#ff6b6b', // Soft Red
            fontSize: '0.75rem',
            fontWeight: 'bold',
            background: 'rgba(0,0,0,0.6)',
            padding: '2px 6px',
            borderRadius: '4px',
            pointerEvents: 'none'
        },
        select: {
            width: '100%',
            padding: '12px 15px',
            borderRadius: '10px',
            border: 'none',
            background: 'rgba(255, 255, 255, 0.9)',
            fontSize: '1rem',
            color: '#1f2937',
            cursor: 'pointer',
            appearance: 'none' // Removes default arrow for cleaner look
        },
        button: {
            width: '100%',
            padding: '14px',
            marginTop: '25px',
            border: 'none',
            borderRadius: '10px',
            background: 'white',
            color: '#005a9c',
            fontSize: '1.1rem',
            fontWeight: '700',
            cursor: 'pointer',
            transition: 'transform 0.2s',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }
    };

    // Helper for rendering inputs
    const renderField = (name, label, type = "text", halfWidth = false) => (
        <div style={{ ...styles.inputGroup, flex: halfWidth ? 1 : 'auto' }}>
            <label style={styles.label}>{label}</label>
            <input
                name={name}
                type={type}
                value={formData[name]}
                onChange={handleChange}
                onBlur={handleBlur}
                style={styles.input(!!fieldErrors[name])}
            />
            {fieldErrors[name] && <span style={styles.errorMsg}>⚠️ {fieldErrors[name]}</span>}
        </div>
    );

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                {success ? (
                    <div style={{animation: 'fadeIn 0.5s'}}>
                        <div style={{fontSize: '4rem', marginBottom: '10px'}}>🎉</div>
                        <h2 style={{fontSize: '2rem', marginBottom: '10px'}}>Welcome!</h2>
                        <p style={{marginBottom: '30px', opacity: 0.9}}>Your account has been created.</p>
                        <Link to="/" style={{...styles.button, display:'block', textDecoration:'none'}}>
                            Login Now
                        </Link>
                    </div>
                ) : (
                    <>
                        <h1 style={{margin: '0 0 10px 0', fontSize: '2rem'}}>Create Account</h1>
                        <p style={{margin: '0 0 30px 0', opacity: 0.8}}>Join the e-Prashikshan Portal</p>

                        <form onSubmit={handleRegister}>

                            <div style={styles.row}>
                                {renderField("firstName", "First Name", "text", true)}
                                {renderField("lastName", "Last Name", "text", true)}
                            </div>

                            {renderField("email", "Email Address", "email")}
                            {renderField("username", "Username")}
                            {renderField("password", "Password", "password")}

                            <div style={styles.inputGroup}>
                                <label style={styles.label}>I am a:</label>
                                <select
                                    name="role"
                                    value={formData.role}
                                    onChange={handleChange}
                                    style={styles.select}
                                >
                                    <option value="STUDENT">Student</option>
                                    <option value="TEACHER">Teacher</option>
                                </select>
                            </div>

                            {formData.role === 'STUDENT' && (
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Select Course:</label>
                                    <select
                                        name="courseId"
                                        value={formData.courseId}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        style={{...styles.select, border: fieldErrors.courseId ? '2px solid #ff6b6b' : 'none'}}
                                    >
                                        <option value="">-- Choose Stream --</option>
                                        {courses.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                    {fieldErrors.courseId && <span style={styles.errorMsg}>⚠️ {fieldErrors.courseId}</span>}
                                </div>
                            )}

                            {serverError && (
                                <div style={{
                                    background: 'rgba(255, 107, 107, 0.2)',
                                    border: '1px solid #ff6b6b',
                                    padding: '10px',
                                    borderRadius: '8px',
                                    marginBottom: '15px',
                                    fontSize: '0.9rem'
                                }}>
                                    {serverError}
                                </div>
                            )}

                            <button
                                type="submit"
                                style={styles.button}
                                onMouseOver={(e) => e.target.style.transform = 'scale(1.02)'}
                                onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
                            >
                                Register
                            </button>
                        </form>

                        <div style={{marginTop: '25px', fontSize: '0.9rem'}}>
                            Already have an account? <Link to="/" style={{color: '#ffd700', fontWeight: 'bold', textDecoration:'none'}}>Login here</Link>
                        </div>
                    </>
                )}
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default Register;