import React from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { useTheme } from '../context/ThemeContext';
import { useState } from 'react';

const Layout = ({ children }) => {
  const { isDark } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div
      className={`min-h-screen ${
        isDark
          ? 'bg-[radial-gradient(circle_at_top,#334155,transparent_25%),linear-gradient(180deg,#020617,#0f172a_45%,#111827)] text-white'
          : 'bg-[radial-gradient(circle_at_top_left,#ffe29f,transparent_22%),radial-gradient(circle_at_top_right,#c4b5fd,transparent_18%),linear-gradient(180deg,#fff8eb,#f8fbff_35%,#f4f7fb)] text-slate-900'
      }`}
    >
      <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="flex-1 p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
