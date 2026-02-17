import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Attendance from './components/Attendance';
import Quiz from './components/Quiz';
import CourseSelection from './components/CourseSelection';
import TeacherDashboard from './components/TeacherDashboard';
import Register from './components/Register';
import AdminDashboard from './components/AdminDashboard';
import Community from './components/Community'; // <--- 1. Import Community
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    return (
        <Router>
            <Routes>
                {/* --- PUBLIC ROUTES --- */}
                <Route path="/" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* --- SHARED ROUTES (Community is for everyone) --- */}
                {/* 2. New Rule: Students, Teachers, and Admins can access Community */}
                <Route element={<ProtectedRoute allowedRoles={['STUDENT', 'TEACHER', 'ADMIN']} />}>
                    <Route path="/community" element={<Community />} />
                </Route>

                {/* --- STUDENT ROUTES --- */}
                <Route element={<ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']} />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/attendance" element={<Attendance />} />
                    <Route path="/quiz" element={<Quiz />} />
                    <Route path="/select-course" element={<CourseSelection />} />
                </Route>

                {/* --- TEACHER ROUTES --- */}
                <Route element={<ProtectedRoute allowedRoles={['TEACHER', 'ADMIN']} />}>
                    <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
                </Route>

                {/* --- ADMIN ROUTES --- */}
                <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                    <Route path="/admin" element={<AdminDashboard />} />
                </Route>

            </Routes>
        </Router>
    );
}

export default App;