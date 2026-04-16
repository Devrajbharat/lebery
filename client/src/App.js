import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

import Home from './pages/Home';
import Auth from './pages/Auth';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import Books from './pages/Books';
import AddBook from './pages/AddBook';
import BookReader from './pages/BookReader';
import Notifications from './pages/Notifications';
import Requests from './pages/Requests';
import Fines from './pages/Fines';
import BorrowHistory from './pages/BorrowHistory';
import Categories from './pages/Categories';
import Students from './pages/Students';
import Reports from './pages/Reports';
import NotFound from './pages/NotFound';

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(circle_at_top,#fff1cc,transparent_35%),linear-gradient(135deg,#fef6e4,#eff6ff_55%,#ecfeff)]">
    <div className="rounded-[28px] border border-white/70 bg-white/80 px-8 py-6 shadow-2xl shadow-slate-200/70 backdrop-blur">
      <p className="text-lg font-semibold text-slate-800">Loading your library...</p>
    </div>
  </div>
);

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <PageLoader />;

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const TeacherRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <PageLoader />;

  return user?.role === 'teacher' ? children : <Navigate to="/student-dashboard" replace />;
};

const StudentRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <PageLoader />;

  return user?.role === 'student' ? children : <Navigate to="/teacher-dashboard" replace />;
};

const LandingRoute = () => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) return <PageLoader />;

  if (!isAuthenticated) {
    return <Home />;
  }

  return <Navigate to={user?.role === 'teacher' ? '/teacher-dashboard' : '/student-dashboard'} replace />;
};

const App = () => {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<LandingRoute />} />
            <Route path="/login" element={<Auth />} />
            <Route path="/signup" element={<Auth />} />

            <Route
              path="/student-dashboard"
              element={
                <ProtectedRoute>
                  <StudentRoute>
                    <StudentDashboard />
                  </StudentRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/teacher-dashboard"
              element={
                <ProtectedRoute>
                  <TeacherRoute>
                    <TeacherDashboard />
                  </TeacherRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/books"
              element={
                <ProtectedRoute>
                  <Books />
                </ProtectedRoute>
              }
            />

            <Route
              path="/books/:id/read"
              element={
                <ProtectedRoute>
                  <BookReader />
                </ProtectedRoute>
              }
            />

            <Route
              path="/books/new"
              element={
                <ProtectedRoute>
                  <TeacherRoute>
                    <AddBook />
                  </TeacherRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <Notifications />
                </ProtectedRoute>
              }
            />

            <Route
              path="/my-requests"
              element={
                <ProtectedRoute>
                  <StudentRoute>
                    <Requests />
                  </StudentRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/requests"
              element={
                <ProtectedRoute>
                  <TeacherRoute>
                    <Requests />
                  </TeacherRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/fines"
              element={
                <ProtectedRoute>
                  <Fines />
                </ProtectedRoute>
              }
            />

            <Route
              path="/borrow-history"
              element={
                <ProtectedRoute>
                  <StudentRoute>
                    <BorrowHistory />
                  </StudentRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/categories"
              element={
                <ProtectedRoute>
                  <TeacherRoute>
                    <Categories />
                  </TeacherRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/students"
              element={
                <ProtectedRoute>
                  <TeacherRoute>
                    <Students />
                  </TeacherRoute>
                </ProtectedRoute>
              }
            />

            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <TeacherRoute>
                    <Reports />
                  </TeacherRoute>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
};

export default App;
