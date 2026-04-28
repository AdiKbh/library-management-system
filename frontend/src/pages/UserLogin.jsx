import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, BookOpen, Loader, ArrowRight } from 'lucide-react';
import { userLogin } from '../services/api';
import { useAuth } from '../context/AuthContext';

const UserLogin = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await userLogin(form);
      const { token, user } = res.data;
      login(user, 'user', token);
      navigate('/dashboard/user');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex noise-bg" style={{ background: '#0a0e1a' }}>
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      {/* Left decorative panel */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] p-14 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0f1629 0%, #141d38 100%)' }}>
        {/* Geometric decorations */}
        <div className="absolute top-0 right-0 w-64 h-64 opacity-10"
          style={{ background: 'radial-gradient(circle, #f5c842, transparent)' }} />
        <div className="absolute bottom-20 left-10 w-48 h-48 opacity-5 rounded-full border-2 border-white" />
        <div className="absolute bottom-40 left-28 w-28 h-28 opacity-5 rounded-full border border-white" />

        {/* Logo */}
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gold-gradient flex items-center justify-center shadow-glow-gold">
            <BookOpen size={22} style={{ color: '#0a0e1a' }} />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">LibraMS</h1>
            <p className="text-sm text-slate-500">Library Management System</p>
          </div>
        </div>

        {/* Hero text */}
        <div className="relative z-10">
          <h2 className="font-display text-5xl font-bold text-white leading-tight mb-6">
            Your Library,<br />
            <span style={{ background: 'linear-gradient(135deg, #f5c842, #e8b923)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Reimagined.
            </span>
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed max-w-sm">
            Discover books, manage reservations, and track your reading journey — all in one place.
          </p>
        </div>

        {/* Stats */}
        <div className="flex gap-10 relative z-10">
          {[['500+', 'Books'], ['120+', 'Members'], ['24/7', 'Access']].map(([val, lbl]) => (
            <div key={lbl}>
              <p className="font-display text-3xl font-bold text-white">{val}</p>
              <p className="text-sm text-slate-500">{lbl}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right login form */}
      <div className="flex-1 flex items-center justify-center p-8 relative z-10">
        <div className="w-full max-w-md page-enter">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 rounded-xl bg-gold-gradient flex items-center justify-center">
              <BookOpen size={18} style={{ color: '#0a0e1a' }} />
            </div>
            <h1 className="font-display text-xl font-bold text-white">LibraMS</h1>
          </div>

          <div className="mb-8">
            <h3 className="font-display text-3xl font-bold text-white mb-2">Welcome back</h3>
            <p className="text-slate-400">Sign in to your member account</p>
          </div>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">Email Address</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} required
                className="input-field" placeholder="you@example.com" />
            </div>

            <div>
              <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <input name="password" type={showPass ? 'text' : 'password'}
                  value={form.password} onChange={handleChange} required
                  className="input-field pr-12" placeholder="••••••••" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-base">
              {loading ? <Loader size={18} className="animate-spin" /> : null}
              {loading ? 'Signing in...' : 'Sign In'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="mt-6 text-center space-y-3">
            <p className="text-slate-500 text-sm">
              Don't have an account?{' '}
              <Link to="/register" className="text-gold-400 hover:text-gold-500 font-semibold transition-colors">
                Register here
              </Link>
            </p>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-white/5" />
              <p className="text-xs text-slate-600">OR</p>
              <div className="flex-1 h-px bg-white/5" />
            </div>
            <Link to="/login/admin"
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:border-white/20 transition-all text-sm">
              <span>👑</span> Sign in as Administrator
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserLogin;
