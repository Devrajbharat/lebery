import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { Button } from '../components/UI';
import { AlertCircle } from 'lucide-react';

const NotFound = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();

  return (
    <div
      className={`${
        isDark ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 to-blue-100'
      } min-h-screen flex items-center justify-center p-4`}
    >
      <div className="text-center">
        <AlertCircle size={80} className="mx-auto mb-6 text-red-500" />
        <h1 className="text-6xl font-bold mb-2">404</h1>
        <h2 className="text-3xl font-bold mb-4">Page Not Found</h2>
        <p
          className={`text-lg mb-8 ${
            isDark ? 'text-gray-400' : 'text-gray-600'
          }`}
        >
          The page you're looking for doesn't exist.
        </p>
        <Button
          onClick={() => navigate('/')}
          className="px-8 py-3 text-lg"
        >
          Go Home
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
