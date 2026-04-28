import React from 'react';
import { Bell, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ title = 'Dashboard' }) => {
  const { user } = useAuth();
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-white/5 flex-shrink-0"
      style={{ background: 'rgba(10,14,26,0.8)', backdropFilter: 'blur(12px)' }}>
      <div className="pl-8 md:pl-0">
        <h2 className="font-display text-xl font-semibold text-white">{title}</h2>
        <p className="text-xs text-slate-500 mt-0.5">{dateStr} &nbsp;·&nbsp; {timeStr}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* Search bar */}
        <div className="hidden sm:flex items-center gap-2 glass-card px-3 py-2 rounded-xl w-48">
          <Search size={14} className="text-slate-500 flex-shrink-0" />
          <input className="bg-transparent text-sm text-slate-300 outline-none w-full placeholder-slate-600"
            placeholder="Search..." />
        </div>

        {/* Notification bell */}
        <button className="relative glass-card p-2.5 rounded-xl hover:bg-white/10 transition-colors">
          <Bell size={16} className="text-slate-400" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-gold-400" />
        </button>

        {/* Avatar */}
        <div className="flex items-center gap-2.5 glass-card px-3 py-2 rounded-xl">
          <div className="w-7 h-7 rounded-full bg-blue-gradient flex items-center justify-center text-white text-xs font-bold">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <span className="text-sm text-slate-300 hidden sm:block font-medium">
            {user?.name?.split(' ')[0] || 'User'}
          </span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
