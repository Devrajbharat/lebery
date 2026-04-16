import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { useIsTeacher } from '../hooks/useRole';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  LayoutDashboard,
  Users,
  Settings,
  Package,
  AlertCircle,
  ClipboardList,
  BarChart3,
  PlusSquare,
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { isDark } = useTheme();
  const isTeacher = useIsTeacher();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const studentLinks = [
    { path: '/student-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/books', label: 'Books', icon: BookOpen },
    { path: '/my-requests', label: 'My Requests', icon: ClipboardList },
    { path: '/borrow-history', label: 'Borrow History', icon: Package },
    { path: '/fines', label: 'Fines', icon: AlertCircle },
  ];

  const teacherLinks = [
    { path: '/teacher-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/books', label: 'Manage Books', icon: BookOpen },
    { path: '/books/new', label: 'Add Book', icon: PlusSquare },
    { path: '/categories', label: 'Categories', icon: Settings },
    { path: '/requests', label: 'Manage Requests', icon: ClipboardList },
    { path: '/students', label: 'Students', icon: Users },
    { path: '/fines', label: 'Fines Management', icon: AlertCircle },
    { path: '/reports', label: 'Reports', icon: BarChart3 },
  ];

  const links = isTeacher ? teacherLinks : studentLinks;

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 lg:hidden"
          onClick={onClose}
          style={{ zIndex: 40 }}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`${
          isDark
            ? 'bg-slate-900/95 text-white'
            : 'bg-white/75 text-slate-900'
        } w-72 min-h-screen border-r ${
          isDark ? 'border-slate-800' : 'border-white/60'
        } p-4 shadow-2xl shadow-slate-200/30 backdrop-blur-xl transform transition-transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 fixed lg:relative lg:z-0 z-50`}
      >
        <div className={`mb-6 rounded-[28px] p-5 ${
          isDark ? 'bg-slate-800/90' : 'bg-gradient-to-br from-orange-50 via-rose-50 to-fuchsia-50'
        }`}>
          <p className="text-xs uppercase tracking-[0.32em] text-slate-500 dark:text-slate-400">Workspace</p>
          <h2 className="mt-2 text-xl font-black">{isTeacher ? 'Teacher Control' : 'Student Library'}</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {isTeacher ? 'Inventory, requests, fines and reports in one colorful panel.' : 'Browse books, manage requests, and track your reading.'}
          </p>
        </div>
        <nav className="space-y-2">
          {links.map(({ path, label, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              onClick={onClose}
              className={`flex items-center gap-3 rounded-2xl px-4 py-3 transition ${
                isActive(path)
                  ? `${
                      isDark
                        ? 'bg-gradient-to-r from-orange-500 via-rose-500 to-fuchsia-600 text-white shadow-lg shadow-orange-500/20'
                        : 'bg-gradient-to-r from-orange-500 via-rose-500 to-fuchsia-600 text-white shadow-lg shadow-orange-200'
                    }`
                  : `${
                      isDark
                        ? 'hover:bg-slate-800'
                        : 'hover:bg-white/90'
                    }`
              }`}
            >
              <Icon size={20} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
