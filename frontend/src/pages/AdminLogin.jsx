import React, { useState } from "react";

import { ArrowRight, Eye, EyeOff, Loader, Shield } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { adminLogin } from "../services/api";

const AdminLogin = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await adminLogin(form);
      const { token, user } = res.data;
      login(user, user.role, token);
      navigate("/dashboard/admin");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Invalid admin credentials. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center noise-bg p-6"
      style={{
        background:
          "linear-gradient(135deg, #0a0e1a 0%, #0f1629 50%, #0a0e1a 100%)",
      }}
    >
      <div
        className="orb orb-1"
        style={{ background: "rgba(245,200,66,0.1)" }}
      />
      <div
        className="orb orb-2"
        style={{ background: "rgba(245,200,66,0.05)" }}
      />

      {/* Card */}
      <div
        className="w-full max-w-md glass-card rounded-3xl border border-white/10 overflow-hidden page-enter"
        style={{ background: "rgba(15,22,41,0.95)" }}
      >
        {/* Top gradient bar */}
        <div
          className="h-1.5 w-full"
          style={{
            background: "linear-gradient(90deg, #f5c842, #e8b923, #f5c842)",
          }}
        />

        <div className="p-8">
          {/* Logo & heading */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gold-gradient mx-auto mb-4 flex items-center justify-center shadow-glow-gold">
              <Shield size={28} style={{ color: "#0a0e1a" }} />
            </div>
            <h2 className="font-display text-3xl font-bold text-white mb-1">
              Admin Portal
            </h2>
            <p className="text-slate-500 text-sm">
              Restricted access · Authorized personnel only
            </p>
          </div>

          {/* Warning badge */}
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-gold-400/8 border border-gold-400/20 mb-6">
            <span className="text-gold-400 text-lg">⚠️</span>
            <p className="text-xs text-gold-400 font-medium">
              This portal is for library administrators only.
            </p>
          </div>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">
                Admin Email
              </label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                className="input-field"
                placeholder="admin@library.com"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  name="password"
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  required
                  className="input-field pr-12"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-base"
            >
              {loading ? (
                <Loader size={18} className="animate-spin" />
              ) : (
                <Shield size={16} />
              )}
              {loading ? "Authenticating..." : "Access Admin Panel"}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/login/user"
              className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-300 transition-colors"
            >
              ← Back to Member Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
