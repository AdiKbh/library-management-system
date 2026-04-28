import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen, LayoutDashboard, Users, BookMarked,
  Receipt, CreditCard, LogOut, Menu, X, Library, ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminLinks = [
  { to: '/dashboard/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/books', icon: BookOpen, label: 'Books' },
  { to: '/shelves', icon: Library, label: 'Shelves' },
  { to: '/transactions', icon: Receipt, label: 'Transactions' },
];

const UserLinks = [
  { to: '/dashboard/user', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/books', icon: BookOpen, label: 'Browse Books' },
  { to: '/reservations', icon: BookMarked, label: 'My Reservations' },
  { to: '/fines', icon: CreditCard, label: 'My Fines' },
];

const Sidebar = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = role === 'admin' ? AdminLinks : UserLinks;

  const handleLogout = () => {
    logout();
    navigate('/login/user');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`px-5 py-6 flex items-center ${collapsed ? 'justify-center' : 'gap-3'}`}>
        <div className="w-9 h-9 rounded-xl bg-gold-gradient flex items-center justify-center flex-shrink-0 shadow-glow-gold">
          <BookOpen size={18} className="text-navy-900" style={{ color: '#0a0e1a' }} />
        </div>
        {!collapsed && (
          <div>
            <h1 className="font-display font-bold text-white text-lg leading-tight">LibraMS</h1>
            <p className="text-xs text-slate2-500 -mt-0.5">
              {role === 'admin' ? 'Admin Portal' : 'User Portal'}
            </p>
          </div>
        )}
      </div>

      {/* Role badge */}
      {!collapsed && (
        <div className="px-4 mb-4">
          <div className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wider uppercase text-center
            ${role === 'admin'
              ? 'bg-gold-gradient text-navy-900'
              : 'bg-blue-gradient text-white'}`}
            style={{ fontSize: '10px' }}>
            {role === 'admin' ? '👑 Administrator' : '👤 Member'}
          </div>
        </div>
      )}

      {/* Divider */}
      <div className="mx-4 mb-4 border-t border-white/5" />

      {/* Nav links */}
      <nav className="flex-1 px-3 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) =>
            `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={() => setMobileOpen(false)}>
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && <span className="flex-1">{label}</span>}
            {!collapsed && <ChevronRight size={14} className="opacity-30" />}
          </NavLink>
        ))}
      </nav>

      {/* User info & logout */}
      <div className="px-3 pb-4 mt-4 border-t border-white/5 pt-4">
        {!collapsed && user && (
          <div className="flex items-center gap-3 mb-3 px-3 py-2.5 rounded-xl glass-card">
            <div className="w-8 h-8 rounded-full bg-blue-gradient flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {user.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate2-200 truncate">{user.name || 'User'}</p>
              <p className="text-xs text-slate2-500 truncate">{user.email || ''}</p>
            </div>
          </div>
        )}
        <button onClick={handleLogout}
          className="sidebar-link w-full text-rose-400 hover:bg-rose-500/10 hover:text-rose-300">
          <LogOut size={18} />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>

      {/* Collapse toggle (desktop) */}
      <button onClick={() => setCollapsed(!collapsed)}
        className="hidden md:flex items-center justify-center py-3 border-t border-white/5 text-slate2-500 hover:text-slate2-200 transition-colors">
        {collapsed
          ? <ChevronRight size={16} />
          : <div className="flex items-center gap-2 text-xs"><X size={14} /><span>Collapse</span></div>}
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 md:hidden glass-card p-2 rounded-xl">
        {mobileOpen ? <X size={20} className="text-white" /> : <Menu size={20} className="text-white" />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 md:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile sidebar */}
      <aside className={`fixed top-0 left-0 h-full z-40 md:hidden transition-transform duration-300
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        w-64 glass-card border-r border-white/8`}
        style={{ background: 'rgba(10,14,26,0.98)' }}>
        <SidebarContent />
      </aside>

      {/* Desktop sidebar */}
      <aside className={`hidden md:flex flex-col flex-shrink-0 h-screen sticky top-0
        transition-all duration-300 border-r border-white/5
        ${collapsed ? 'w-20' : 'w-60'}`}
        style={{ background: 'rgba(10,14,26,0.95)', backdropFilter: 'blur(20px)' }}>
        <SidebarContent />
      </aside>
    </>
  );
};

export default Sidebar;
