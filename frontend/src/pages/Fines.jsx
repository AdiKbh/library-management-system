import React, { useEffect, useState } from 'react';
import { CreditCard, RefreshCw, CheckCircle, DollarSign, AlertTriangle } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { getUserFines, payFine } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Fines = () => {
  const { user } = useAuth();
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(null);
  const [toast, setToast] = useState(null);

  const fetchFines = async () => {
    if (!user?.user_id) return;
    setLoading(true);
    try {
      const res = await getUserFines(user.user_id);
      const data = Array.isArray(res.data.data) ? res.data.data : (Array.isArray(res.data) ? res.data : []);
      setFines(data);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetchFines(); }, [user]);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handlePay = async (id) => {
    setPaying(id);
    try {
      await payFine(id);
      setFines(f => f.map(fi => fi.fine_id === id ? { ...fi, status: 'paid' } : fi));
      showToast('Fine paid successfully! ✓');
    } catch {
      showToast('Payment failed. Try again.', 'error');
    } finally {
      setPaying(null);
    }
  };

  const totalPending = fines.filter(f => f.status !== 'paid').reduce((s, f) => s + (f.amount || 0), 0);
  const totalPaid = fines.filter(f => f.status === 'paid').reduce((s, f) => s + (f.amount || 0), 0);

  return (
    <div className="flex min-h-screen" style={{ background: '#0a0e1a' }}>
      <Sidebar />

      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl shadow-xl text-sm font-medium flex items-center gap-3
          ${toast.type === 'error' ? 'bg-rose-500/20 border border-rose-500/30 text-rose-300' : 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-300'}`}>
          <span>{toast.type === 'error' ? '✗' : '✓'}</span>
          {toast.msg}
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="My Fines" />
        <main className="flex-1 p-6 lg:p-8 space-y-6 page-enter overflow-auto">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">Fine Management</h2>
              <p className="text-slate-500 text-sm mt-1">View and settle your library dues</p>
            </div>
            <button onClick={fetchFines} className="btn-secondary flex items-center gap-2 text-sm">
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-card rounded-2xl p-5 border border-rose-500/20"
              style={{ background: 'rgba(244,63,94,0.05)' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-xl bg-rose-gradient flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #f43f5e, #ec4899)' }}>
                  <AlertTriangle size={16} className="text-white" />
                </div>
                <span className="text-sm text-slate-400">Pending Dues</span>
              </div>
              <p className="font-display text-3xl font-bold text-rose-400">₹{totalPending}</p>
            </div>

            <div className="glass-card rounded-2xl p-5 border border-emerald-500/20"
              style={{ background: 'rgba(16,185,129,0.05)' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                  <CheckCircle size={16} className="text-white" />
                </div>
                <span className="text-sm text-slate-400">Total Paid</span>
              </div>
              <p className="font-display text-3xl font-bold text-emerald-400">₹{totalPaid}</p>
            </div>

            <div className="glass-card rounded-2xl p-5 border border-white/8">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #f5c842, #e8b923)' }}>
                  <DollarSign size={16} style={{ color: '#0a0e1a' }} />
                </div>
                <span className="text-sm text-slate-400">Total Fines</span>
              </div>
              <p className="font-display text-3xl font-bold text-white">{fines.length}</p>
            </div>
          </div>

          {/* Fines table */}
          <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
            <div className="flex items-center gap-3 px-6 py-5 border-b border-white/5">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #f43f5e, #ec4899)' }}>
                <CreditCard size={14} className="text-white" />
              </div>
              <h3 className="font-display font-semibold text-white">Fine History</h3>
            </div>

            {loading ? (
              <div className="p-8 space-y-3">
                {[...Array(3)].map((_, i) => <div key={i} className="h-14 bg-white/3 rounded-xl animate-pulse" />)}
              </div>
            ) : fines.length === 0 ? (
              <div className="py-20 text-center">
                <div className="w-16 h-16 rounded-2xl glass-card mx-auto mb-4 flex items-center justify-center">
                  <CheckCircle size={28} className="text-emerald-600" />
                </div>
                <p className="text-slate-400 font-medium">No fines!</p>
                <p className="text-slate-600 text-sm mt-1">You're all clear 🎉</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Book</th>
                      <th>Reason</th>
                      <th>Amount</th>
                      <th>Issued On</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fines.map((fine, i) => (
                      <tr key={fine.fine_id || i}>
                        <td className="text-slate-600 font-mono text-xs">{i + 1}</td>
                        <td className="text-white font-semibold">{fine.book_title || fine.book_id || '—'}</td>
                        <td className="text-slate-400 text-sm">{fine.reason || 'Late return'}</td>
                        <td>
                          <span className="font-bold text-rose-400">₹{fine.amount || 0}</span>
                        </td>
                        <td className="text-slate-500 text-xs">
                          {fine.created_at ? new Date(fine.created_at).toLocaleDateString() : '—'}
                        </td>
                        <td>
                          <span className={`badge ${fine.status === 'paid' ? 'badge-green' : 'badge-red'}`}>
                            {fine.status === 'paid' ? '✓ Paid' : 'Pending'}
                          </span>
                        </td>
                        <td>
                          {fine.status !== 'paid' ? (
                            <button
                              onClick={() => handlePay(fine.fine_id)}
                              disabled={paying === fine.fine_id}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gold-gradient transition-opacity hover:opacity-90"
                              style={{ color: '#0a0e1a' }}>
                              {paying === fine.fine_id
                                ? <RefreshCw size={12} className="animate-spin" />
                                : <CreditCard size={12} />}
                              Pay Now
                            </button>
                          ) : (
                            <span className="text-xs text-slate-600 flex items-center gap-1">
                              <CheckCircle size={12} /> Settled
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Fines;
