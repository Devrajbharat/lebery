import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, Moon, Sparkles, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useIsTeacher } from '../hooks/useRole';
import { notificationAPI } from '../services/api';

const Header = ({ onMenuClick }) => {
  const { isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const isTeacher = useIsTeacher();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await notificationAPI.getNotifications({ limit: 1 });
        setUnreadCount(response.data.unreadCount);
      } catch (error) {
        console.error('Error fetching notifications:', error);
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/40 bg-white/80 backdrop-blur-xl dark:border-slate-700/70 dark:bg-slate-950/70">
      <div className="flex items-center justify-between px-4 py-4 lg:px-8">
        <div className="flex items-center gap-4">
          <button
            className={`grid h-11 w-11 place-items-center rounded-2xl transition lg:hidden ${
              isDark
                ? 'bg-slate-800 text-white hover:bg-slate-700'
                : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
            }`}
            onClick={onMenuClick}
          >
            <Menu size={22} />
          </button>
          <Link
            to={isTeacher ? '/teacher-dashboard' : '/student-dashboard'}
            className="flex items-center gap-3"
          >
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-orange-400 via-rose-500 to-fuchsia-600 text-white shadow-lg shadow-orange-200">
              <Sparkles size={22} />
            </div>
            <div>
              <p className="text-2xl font-black tracking-tight text-slate-950 dark:text-white">Lebery</p>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                {isTeacher ? 'Teacher Studio' : 'Student Space'}
              </p>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className={`grid h-11 w-11 place-items-center rounded-2xl transition ${
              isDark
                ? 'bg-slate-800 text-white hover:bg-slate-700'
                : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
            }`}
            title="Toggle theme"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <Link
            to="/notifications"
            className={`relative grid h-11 w-11 place-items-center rounded-2xl transition ${
              isDark
                ? 'bg-slate-800 text-white hover:bg-slate-700'
                : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
            }`}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </Link>

          <div className="hidden h-10 w-px bg-slate-200 dark:bg-slate-700 md:block" />

          <div className="hidden md:block">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{user?.name}</p>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              {isTeacher ? 'Teacher' : 'Student'}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-950 text-white transition hover:bg-rose-500"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
