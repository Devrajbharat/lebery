import React from 'react';
import { useTheme } from '../context/ThemeContext';

export const Card = ({ children, className = '' }) => {
  const { isDark } = useTheme();

  return (
    <div
      className={`rounded-[28px] border p-6 shadow-xl transition ${
        isDark
          ? 'border-slate-700 bg-slate-900/75 shadow-slate-950/30'
          : 'border-white/70 bg-white/80 shadow-slate-200/70'
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const Button = ({ children, variant = 'primary', className = '', ...props }) => {
  const { isDark } = useTheme();

  const variants = {
    primary:
      'bg-gradient-to-r from-orange-500 via-rose-500 to-fuchsia-600 text-white shadow-lg shadow-orange-200 hover:shadow-xl hover:brightness-105 disabled:opacity-60',
    secondary: isDark
      ? 'border border-slate-600 bg-slate-800 text-white hover:bg-slate-700'
      : 'border border-slate-200 bg-white text-slate-900 hover:border-slate-400',
    danger: 'bg-red-600 text-white hover:bg-red-700 disabled:opacity-60',
    success: 'bg-emerald-500 text-white hover:bg-emerald-600',
  };

  return (
    <button
      className={`rounded-full px-5 py-3 font-semibold transition duration-200 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export const Input = ({ className = '', ...props }) => {
  const { isDark } = useTheme();

  return (
    <input
      className={`w-full rounded-2xl border px-4 py-3 outline-none transition ${
        isDark
          ? 'border-slate-600 bg-slate-800 text-white placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20'
          : 'border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-200'
      } ${className}`}
      {...props}
    />
  );
};

export const Select = ({ className = '', children, ...props }) => {
  const { isDark } = useTheme();

  return (
    <select
      className={`w-full rounded-2xl border px-4 py-3 outline-none transition ${
        isDark
          ? 'border-slate-600 bg-slate-800 text-white focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20'
          : 'border-slate-200 bg-white text-slate-900 focus:border-orange-400 focus:ring-2 focus:ring-orange-200'
      } ${className}`}
      {...props}
    >
      {children}
    </select>
  );
};

export const Badge = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    default: 'bg-sky-100 text-sky-800',
    success: 'bg-emerald-100 text-emerald-800',
    danger: 'bg-rose-100 text-rose-800',
    warning: 'bg-amber-100 text-amber-800',
    pending: 'bg-slate-200 text-slate-700',
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
