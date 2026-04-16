import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { AlertCircle, CheckCircle, Info, Sparkles, XCircle } from 'lucide-react';

export const Alert = ({ type = 'info', title, message, onClose }) => {
  const { isDark } = useTheme();

  const variants = {
    success: {
      icon: CheckCircle,
      bg: isDark ? 'bg-green-900 border-green-700' : 'bg-green-50 border-green-200',
      text: isDark ? 'text-green-100' : 'text-green-800',
      title: isDark ? 'text-green-100' : 'text-green-900',
    },
    error: {
      icon: XCircle,
      bg: isDark ? 'bg-red-900 border-red-700' : 'bg-red-50 border-red-200',
      text: isDark ? 'text-red-100' : 'text-red-800',
      title: isDark ? 'text-red-100' : 'text-red-900',
    },
    warning: {
      icon: AlertCircle,
      bg: isDark ? 'bg-yellow-900 border-yellow-700' : 'bg-yellow-50 border-yellow-200',
      text: isDark ? 'text-yellow-100' : 'text-yellow-800',
      title: isDark ? 'text-yellow-100' : 'text-yellow-900',
    },
    info: {
      icon: Info,
      bg: isDark ? 'bg-blue-900 border-blue-700' : 'bg-blue-50 border-blue-200',
      text: isDark ? 'text-blue-100' : 'text-blue-800',
      title: isDark ? 'text-blue-100' : 'text-blue-900',
    },
  };

  const variant = variants[type];
  const Icon = variant.icon;

  return (
    <div className={`${variant.bg} border rounded-lg p-4 mb-4 flex gap-3`}>
      <Icon size={20} className={`${variant.text} flex-shrink-0 mt-0.5`} />
      <div className="flex-1">
        {title && <h3 className={`font-semibold ${variant.title}`}>{title}</h3>}
        <p className={variant.text}>{message}</p>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className={`text-lg font-bold ${variant.text} hover:opacity-75`}
        >
          ×
        </button>
      )}
    </div>
  );
};

export const Loading = () => {
  const { isDark } = useTheme();

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Loading...</p>
      </div>
    </div>
  );
};

export const EmptyState = ({ icon: Icon, title, message, action }) => {
  const { isDark } = useTheme();

  return (
    <div className="flex flex-col items-center justify-center min-h-96">
      <Icon size={64} className={isDark ? 'text-gray-600' : 'text-gray-400'} />
      <h3 className={`text-xl font-semibold mt-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
        {title}
      </h3>
      <p className={`text-center max-w-md mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
        {message}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};

export const Toast = ({ show, type = 'success', title, message }) => {
  const { isDark } = useTheme();

  if (!show) {
    return null;
  }

  const variants = {
    success: {
      icon: CheckCircle,
      tone: isDark ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-100' : 'border-emerald-200 bg-emerald-50 text-emerald-900',
    },
    info: {
      icon: Sparkles,
      tone: isDark ? 'border-sky-500/30 bg-sky-500/15 text-sky-100' : 'border-sky-200 bg-sky-50 text-sky-900',
    },
  };

  const selected = variants[type] || variants.success;
  const Icon = selected.icon;

  return (
    <div className="pointer-events-none fixed right-4 top-24 z-[70] animate-[toastIn_320ms_ease-out]">
      <div
        className={`pointer-events-auto min-w-[280px] max-w-sm rounded-[24px] border px-5 py-4 shadow-2xl backdrop-blur ${selected.tone}`}
      >
        <div className="flex items-start gap-3">
          <div className="mt-0.5">
            <Icon size={20} />
          </div>
          <div>
            <p className="font-semibold">{title}</p>
            <p className="mt-1 text-sm opacity-90">{message}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
