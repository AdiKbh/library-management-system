import React, { useEffect, useState } from 'react';
import { Library, Plus, RefreshCw } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { getShelves, addShelf } from '../services/api';

const Shelves = () => {
  const [shelves, setShelves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ shelf_number: '', section: '', floor: '', capacity: '' });
  const [adding, setAdding] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchShelves = async () => {
    setLoading(true);
    try {
      const res = await getShelves();
      setShelves(res.data.data || []);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetchShelves(); }, []);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setAdding(true);
    try {
      await addShelf({ 
        ...form, 
        floor: Number(form.floor),
        capacity: Number(form.capacity) 
      });
      setForm({ shelf_number: '', section: '', floor: '', capacity: '' });
      setShowForm(false);
      fetchShelves();
      showToast('Shelf added successfully!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add shelf', 'error');
    } finally { setAdding(false); }
  };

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
        <Navbar title="Shelf Management" />
        <main className="flex-1 p-6 lg:p-8 space-y-6 page-enter overflow-auto">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">Library Shelves</h2>
              <p className="text-slate-500 text-sm mt-1">Organize your physical collection</p>
            </div>
            <div className="flex gap-3">
              <button onClick={fetchShelves} className="btn-secondary flex items-center gap-2 text-sm">
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              </button>
              <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 text-sm">
                <Plus size={16} />
                Add Shelf
              </button>
            </div>
          </div>

          {/* Add shelf form */}
          {showForm && (
            <div className="glass-card rounded-2xl border border-white/5 p-6">
              <h3 className="font-display font-semibold text-white mb-5">New Shelf Details</h3>
              <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">Shelf Number *</label>
                  <input value={form.shelf_number} onChange={e => setForm(f => ({ ...f, shelf_number: e.target.value }))}
                    required className="input-field" placeholder="e.g. A-1" />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">Section</label>
                  <input value={form.section} onChange={e => setForm(f => ({ ...f, section: e.target.value }))}
                    className="input-field" placeholder="e.g. Science" />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">Floor</label>
                  <input value={form.floor} onChange={e => setForm(f => ({ ...f, floor: e.target.value }))}
                    type="number" className="input-field" placeholder="e.g. 2" />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">Capacity</label>
                  <input value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))}
                    type="number" className="input-field" placeholder="e.g. 50" />
                </div>
                <div className="col-span-full flex gap-3 justify-end mt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" disabled={adding} className="btn-primary flex items-center gap-2">
                    {adding ? <RefreshCw size={14} className="animate-spin" /> : null}
                    {adding ? 'Adding...' : 'Add Shelf'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Shelves grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => <div key={i} className="glass-card rounded-2xl p-6 h-32 animate-pulse" />)}
            </div>
          ) : shelves.length === 0 ? (
            <div className="glass-card rounded-2xl py-20 text-center border border-white/5">
              <div className="w-16 h-16 rounded-2xl glass-card mx-auto mb-4 flex items-center justify-center">
                <Library size={28} className="text-slate-600" />
              </div>
              <p className="text-slate-400 font-medium">No shelves configured</p>
              <p className="text-slate-600 text-sm mt-1">Add your first shelf to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {shelves.map((shelf, i) => (
                <div key={shelf.shelf_id || i}
                  className="glass-card rounded-2xl p-6 border border-white/5 hover:border-white/10 transition-all group"
                  style={{ animationDelay: `${i * 60}ms`, animation: 'slideUp 0.4s ease forwards', opacity: 0 }}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg, #f5c842, #e8b923)' }}>
                      <Library size={18} style={{ color: '#0a0e1a' }} />
                    </div>
                    <span className="badge badge-blue text-xs">ID: {shelf.shelf_id}</span>
                  </div>
                  <h4 className="font-display font-semibold text-white text-lg">
                    {shelf.shelf_number ? `Shelf ${shelf.shelf_number}` : `Shelf ${shelf.shelf_id}`}
                  </h4>
                  <div className="space-y-1 mt-2">
                    {shelf.section && <p className="text-slate-400 text-sm flex items-center gap-2">
                      <span className="text-slate-600 text-xs uppercase font-bold tracking-wider w-16">Section:</span> 
                      {shelf.section}
                    </p>}
                    {shelf.floor !== undefined && <p className="text-slate-400 text-sm flex items-center gap-2">
                      <span className="text-slate-600 text-xs uppercase font-bold tracking-wider w-16">Floor:</span> 
                      {shelf.floor}
                    </p>}
                  </div>
                  {shelf.capacity && (
                    <div className="mt-4 pt-3 border-t border-white/5">
                      <p className="text-xs text-slate-500 flex items-center justify-between">
                        <span>Max Capacity</span>
                        <span className="text-slate-300 font-semibold">{shelf.capacity} books</span>
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Shelves;
