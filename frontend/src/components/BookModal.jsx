import React, { useState, useEffect } from 'react';
import { X, BookOpen, Loader } from 'lucide-react';
import { addBook, updateBook, getShelves } from '../services/api';

const INITIAL = {
  title: '', author: '', publisher: '',
  published_year: '', category: '', language: 'English',
  total_copies: '', available_copies: '', shelf_id: ''
};

const CATEGORIES = ['Education', 'Fiction', 'Science', 'Technology', 'History', 'Biography', 'Arts', 'Other'];

const BookModal = ({ book, onClose, onSaved }) => {
  const isEdit = !!book;
  const [form, setForm] = useState(isEdit ? { ...book } : { ...INITIAL });
  const [shelves, setShelves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getShelves().then(res => {
      const data = Array.isArray(res.data.data) ? res.data.data : (Array.isArray(res.data) ? res.data : []);
      setShelves(data);
    }).catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isEdit) {
        await updateBook(book.book_id, form);
      } else {
        await addBook({
          ...form,
          published_year: Number(form.published_year),
          total_copies: Number(form.total_copies),
          available_copies: Number(form.available_copies),
          shelf_id: Number(form.shelf_id),
        });
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-xl mx-4 glass-card rounded-2xl border border-white/10 overflow-hidden"
        style={{ background: 'rgba(15,22,41,0.98)' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gold-gradient flex items-center justify-center">
              <BookOpen size={16} style={{ color: '#0a0e1a' }} />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                {isEdit ? 'Edit Book' : 'Add New Book'}
              </h3>
              <p className="text-xs text-slate-500">
                {isEdit ? 'Update book information' : 'Fill in the book details below'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 transition-colors text-slate-400 hover:text-white">
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {error && (
            <div className="px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1.5">Title *</label>
              <input name="title" value={form.title} onChange={handleChange} required
                className="input-field" placeholder="e.g. Database Management Systems" />
            </div>

            <div>
              <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1.5">Author *</label>
              <input name="author" value={form.author} onChange={handleChange} required
                className="input-field" placeholder="e.g. Korth" />
            </div>

            <div>
              <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1.5">Publisher</label>
              <input name="publisher" value={form.publisher} onChange={handleChange}
                className="input-field" placeholder="e.g. McGraw Hill" />
            </div>

            <div>
              <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1.5">Published Year</label>
              <input name="published_year" value={form.published_year} onChange={handleChange} type="number"
                className="input-field" placeholder="e.g. 2022" min="1900" max="2100" />
            </div>

            <div>
              <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1.5">Category</label>
              <select name="category" value={form.category} onChange={handleChange} className="input-field">
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1.5">Language</label>
              <input name="language" value={form.language} onChange={handleChange}
                className="input-field" placeholder="e.g. English" />
            </div>

            <div>
              <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1.5">Shelf</label>
              <select name="shelf_id" value={form.shelf_id} onChange={handleChange} className="input-field">
                <option value="">Select shelf</option>
                {shelves.map(s => (
                  <option key={s.shelf_id} value={s.shelf_id}>
                    {s.shelf_number ? `Shelf ${s.shelf_number} (${s.section || 'No Section'})` : `ID: ${s.shelf_id}`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1.5">Total Copies *</label>
              <input name="total_copies" value={form.total_copies} onChange={handleChange} required type="number" min="1"
                className="input-field" placeholder="10" />
            </div>

            <div>
              <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1.5">Available Copies</label>
              <input name="available_copies" value={form.available_copies} onChange={handleChange} type="number" min="0"
                className="input-field" placeholder="10" />
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/8 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={handleSubmit} disabled={loading}
            className="btn-primary flex items-center gap-2 min-w-[120px] justify-center">
            {loading ? <Loader size={16} className="animate-spin" /> : null}
            {loading ? 'Saving...' : (isEdit ? 'Save Changes' : 'Add Book')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookModal;
