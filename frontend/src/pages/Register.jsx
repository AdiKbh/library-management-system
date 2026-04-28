import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, BookOpen, Loader, ArrowRight, UserPlus } from 'lucide-react';
import { registerUser } from '../services/api';

const Register = () => {
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone_number: '', role: 'user'
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await registerUser(form);
      setSuccess(true);
      setTimeout(() => navigate('/login/user'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0e1a' }}>
        <div className="text-center page-enter">
          <div className="w-20 h-20 rounded-full bg-emerald-500/20 border border-emerald-500/30 mx-auto mb-6 flex items-center justify-center">
            <span className="text-4xl">✓</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-white mb-2">Registration Successful!</h2>
          <p className="text-slate-400">Redirecting you to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 noise-bg" style={{ background: '#0a0e1a' }}>
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      <div className="w-full max-w-md page-enter relative z-10">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gold-gradient flex items-center justify-center">
            <BookOpen size={18} style={{ color: '#0a0e1a' }} />
          </div>
          <h1 className="font-display text-xl font-bold text-white">LibraMS</h1>
        </div>

        <div className="glass-card rounded-2xl border border-white/10 p-8" style={{ background: 'rgba(15,22,41,0.95)' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-gradient flex items-center justify-center">
              <UserPlus size={18} className="text-white" />
            </div>
            <div>
              <h3 className="font-display text-2xl font-bold text-white">Create Account</h3>
              <p className="text-slate-500 text-sm">Join our library community</p>
            </div>
          </div>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">Full Name *</label>
              <input name="name" value={form.name} onChange={handleChange} required
                className="input-field" placeholder="Amit Kumar" />
            </div>

            <div>
              <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">Email Address *</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} required
                className="input-field" placeholder="amit@gmail.com" />
            </div>

            <div>
              <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">Phone Number</label>
              <input name="phone_number" value={form.phone_number} onChange={handleChange}
                className="input-field" placeholder="9876501234" />
            </div>

            <div>
              <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">Password *</label>
              <div className="relative">
                <input name="password" type={showPass ? 'text' : 'password'}
                  value={form.password} onChange={handleChange} required minLength="6"
                  className="input-field pr-12" placeholder="Min. 6 characters" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-base mt-2">
              {loading ? <Loader size={18} className="animate-spin" /> : null}
              {loading ? 'Creating Account...' : 'Create Account'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <p className="text-center text-slate-500 text-sm mt-6">
            Already a member?{' '}
            <Link to="/login/user" className="text-gold-400 hover:text-gold-500 font-semibold transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
