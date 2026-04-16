import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Alert } from '../components/Common';
import { Input, Button } from '../components/UI';

const Auth = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { login, signup, isAuthenticated, user } = useAuth();

  const isSignup = location.pathname === '/signup';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate(user?.role === 'teacher' ? '/teacher-dashboard' : '/student-dashboard');
    }
  }, [isAuthenticated, user, navigate]);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'student',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isSignup) {
        await signup(formData);
        setSuccess('Signup successful! Redirecting...');
        setTimeout(
          () => navigate(formData.role === 'teacher' ? '/teacher-dashboard' : '/student-dashboard'),
          1500
        );
      } else {
        await login(formData.email, formData.password);
        setSuccess('Login successful! Redirecting...');
      }
    } catch (err) {
      const details = err.response?.data?.details;
      const message = err.response?.data?.message || 'An error occurred';
      setError(Array.isArray(details) && details.length > 0 ? details.join(', ') : message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`${
        isDark ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 to-blue-100'
      } min-h-screen flex items-center justify-center p-4`}
    >
      <div
        className={`${
          isDark ? 'bg-gray-800' : 'bg-white'
        } rounded-xl shadow-2xl p-8 w-full max-w-md`}
      >
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-600 mb-2">📚 Library</h1>
          <h2 className="text-2xl font-bold mb-2">
            {isSignup ? 'Create Account' : 'Welcome Back'}
          </h2>
          <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>
            {isSignup
              ? 'Join our library system'
              : 'Login to your account'}
          </p>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <div>
              <label className={`block mb-2 font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Full Name
              </label>
              <Input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                required={isSignup}
              />
            </div>
          )}

          <div>
            <label className={`block mb-2 font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Email
            </label>
            <Input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="email@example.com"
              required
            />
          </div>

          <div>
            <label className={`block mb-2 font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Password
            </label>
            <Input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />
          </div>

          {isSignup && (
            <div>
              <label className={`block mb-2 font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Role
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className={`${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300'
                } w-full border rounded-lg px-4 py-2`}
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
              </select>
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full"
          >
            {loading ? 'Loading...' : isSignup ? 'Sign Up' : 'Login'}
          </Button>
        </form>

        <p className={`text-center mt-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
          <Link
            to={isSignup ? '/login' : '/signup'}
            className="text-blue-600 hover:text-blue-700 font-semibold"
          >
            {isSignup ? 'Login' : 'Sign Up'}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Auth;
