import React, { useEffect, useState } from 'react';
import { BookMarked, Calendar, RefreshCw, Clock } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { getUserReservations } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Reservations = () => {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReservations = async () => {
    if (!user?.user_id) return;
    setLoading(true);
    try {
      const res = await getUserReservations(user.user_id);
      const data = Array.isArray(res.data.data) ? res.data.data : (Array.isArray(res.data) ? res.data : []);
      setReservations(data);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetchReservations(); }, [user]);

  const statusColor = (s) => {
    if (s === 'active') return 'badge-green';
    if (s === 'cancelled') return 'badge-red';
    if (s === 'fulfilled') return 'badge-blue';
    return 'badge-yellow';
  };

  return (
    <div className="flex min-h-screen" style={{ background: '#0a0e1a' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="My Reservations" />
        <main className="flex-1 p-6 lg:p-8 space-y-6 page-enter overflow-auto">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">Book Reservations</h2>
              <p className="text-slate-500 text-sm mt-1">Manage your reserved books</p>
            </div>
            <button onClick={fetchReservations} className="btn-secondary flex items-center gap-2 text-sm">
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
            <div className="flex items-center gap-3 px-6 py-5 border-b border-white/5">
              <div className="w-8 h-8 rounded-lg bg-purple-gradient flex items-center justify-center">
                <BookMarked size={14} className="text-white" />
              </div>
              <h3 className="font-display font-semibold text-white">All Reservations</h3>
              <span className="badge badge-blue ml-auto">{reservations.length}</span>
            </div>

            {loading ? (
              <div className="p-8 space-y-3">
                {[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-white/3 rounded-xl animate-pulse" />)}
              </div>
            ) : reservations.length === 0 ? (
              <div className="py-20 text-center">
                <div className="w-16 h-16 rounded-2xl glass-card mx-auto mb-4 flex items-center justify-center">
                  <BookMarked size={28} className="text-slate-600" />
                </div>
                <p className="text-slate-400 font-medium">No reservations yet</p>
                <p className="text-slate-600 text-sm mt-1">Browse books to make your first reservation</p>
                <a href="/books" className="inline-block mt-4 btn-primary text-sm px-5 py-2.5">
                  Browse Books →
                </a>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Book Title</th>
                      <th>Author</th>
                      <th>Reserved On</th>
                      <th>Expiry</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map((r, i) => (
                      <tr key={r.reservation_id || i}>
                        <td className="text-slate-600 font-mono text-xs">{i + 1}</td>
                        <td className="text-white font-semibold">{r.book_title || r.book_id || '—'}</td>
                        <td className="text-slate-400">{r.author || '—'}</td>
                        <td className="text-slate-500 text-xs">
                          <div className="flex items-center gap-1.5">
                            <Calendar size={12} />
                            {r.created_at ? new Date(r.created_at).toLocaleDateString() : '—'}
                          </div>
                        </td>
                        <td className="text-slate-500 text-xs">
                          <div className="flex items-center gap-1.5">
                            <Clock size={12} />
                            {r.expiry_date ? new Date(r.expiry_date).toLocaleDateString() : '—'}
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${statusColor(r.status)}`}>
                            {r.status || 'Pending'}
                          </span>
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

export default Reservations;
