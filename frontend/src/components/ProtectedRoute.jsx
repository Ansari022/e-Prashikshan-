import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

// This component wraps around your secret pages
const ProtectedRoute = ({ allowedRoles }) => {

    // 1. Get User from Session
    let user = null;
    try {
        user = JSON.parse(sessionStorage.getItem('user'));
    } catch (e) {
        user = null;
    }

    // 2. Check: Are they logged in?
    if (!user) {
        // If not logged in, kick them out to Login Page
        return <Navigate to="/" replace />;
    }

    // 3. Check: Do they have the right Role?
    // If allowedRoles is empty, we just assume any logged-in user is fine.
    if (allowedRoles && !allowedRoles.includes(user.role)) {

        // If a Student tries to go to Admin, kick them to their Dashboard
        if (user.role === 'STUDENT') return <Navigate to="/dashboard" replace />;
        if (user.role === 'TEACHER') return <Navigate to="/teacher-dashboard" replace />;
        if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;

        // Fallback
        return <Navigate to="/" replace />;
    }

    // 4. Access Granted! Render the child page (Outlet)
    return <Outlet />;
};

export default ProtectedRoute;