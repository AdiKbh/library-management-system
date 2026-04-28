import React, { useEffect, useState } from "react";

import {
  BookMarked,
  BookOpen,
  Edit2,
  Filter,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";

import BookModal from "../components/BookModal";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import { createReservation, deleteBook, getBooks } from "../services/api";

const CATEGORIES = [
  "All",
  "Education",
  "Fiction",
  "Science",
  "Technology",
  "History",
  "Biography",
  "Arts",
  "Other",
];

const Books = () => {
  const { role, user } = useAuth();
  const isAdmin = role === "admin";

  const [books, setBooks] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editBook, setEditBook] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [reserving, setReserving] = useState(null);
  const [reserved, setReserved] = useState(new Set());
  const [toast, setToast] = useState(null);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await getBooks();
      const booksData = Array.isArray(res.data.data) ? res.data.data : [];
      setBooks(booksData);
    } catch {
      showToast("Failed to load books", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  useEffect(() => {
    let result = Array.isArray(books) ? books : [];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (b) =>
          b.title?.toLowerCase().includes(q) ||
          b.author?.toLowerCase().includes(q) ||
          b.category?.toLowerCase().includes(q)
      );
    }
    if (categoryFilter !== "All") {
      result = result.filter((b) => b.category === categoryFilter);
    }
    setFiltered(result);
  }, [books, search, categoryFilter]);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this book permanently?")) return;
    setDeleting(id);
    try {
      await deleteBook(id);
      setBooks((b) => b.filter((bk) => bk.book_id !== id));
      showToast("Book deleted successfully");
    } catch {
      showToast("Failed to delete book", "error");
    } finally {
      setDeleting(null);
    }
  };

  const handleReserve = async (bookId) => {
    if (!user?.user_id) return;
    setReserving(bookId);
    try {
      await createReservation({ user_id: user.user_id, book_id: bookId });
      setReserved((prev) => new Set([...prev, bookId]));
      showToast("Book reserved successfully! 📚");
    } catch (err) {
      showToast(err.response?.data?.message || "Reservation failed", "error");
    } finally {
      setReserving(null);
    }
  };

  const handleEdit = (book) => {
    setEditBook(book);
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditBook(null);
    setShowModal(true);
  };

  return (
    <div className="flex min-h-screen" style={{ background: "#0a0e1a" }}>
      <Sidebar />

      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl shadow-xl text-sm font-medium flex items-center gap-3
          ${
            toast.type === "error"
              ? "bg-rose-500/20 border border-rose-500/30 text-rose-300"
              : "bg-emerald-500/20 border border-emerald-500/30 text-emerald-300"
          }`}
          style={{ animation: "slideUp 0.3s ease" }}
        >
          <span>{toast.type === "error" ? "✗" : "✓"}</span>
          {toast.msg}
          <button onClick={() => setToast(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title={isAdmin ? "Book Management" : "Browse Books"} />

        <main className="flex-1 p-6 lg:p-8 space-y-6 page-enter overflow-auto">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                {isAdmin ? "Manage Collection" : "Library Collection"}
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                {Array.isArray(filtered) ? filtered.length : 0} book
                {filtered.length !== 1 ? "s" : ""} found
              </p>
            </div>
            <div className="flex gap-3 flex-wrap">
              <button
                onClick={fetchBooks}
                className="btn-secondary flex items-center gap-2 text-sm"
              >
                <RefreshCw
                  size={14}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
              {isAdmin && (
                <button
                  onClick={handleAdd}
                  className="btn-primary flex items-center gap-2 text-sm"
                >
                  <Plus size={16} />
                  Add Book
                </button>
              )}
            </div>
          </div>

          {/* Search & filter bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-10"
                placeholder="Search by title, author, or category…"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Filter size={14} className="text-slate-500 hidden sm:block" />
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
                    ${
                      categoryFilter === cat
                        ? "bg-gold-gradient text-navy-900"
                        : "glass-card text-slate-400 hover:text-white border border-white/5"
                    }`}
                  style={categoryFilter === cat ? { color: "#0a0e1a" } : {}}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Books table */}
          <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
            {loading ? (
              <div className="p-8 space-y-3">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="h-14 bg-white/3 rounded-xl animate-pulse"
                  />
                ))}
              </div>
            ) : !Array.isArray(filtered) || filtered.length === 0 ? (
              <div className="py-20 text-center">
                <div className="w-16 h-16 rounded-2xl glass-card mx-auto mb-4 flex items-center justify-center">
                  <BookOpen size={28} className="text-slate-600" />
                </div>
                <p className="text-slate-400 font-medium text-lg">
                  No books found
                </p>
                <p className="text-slate-600 text-sm mt-1">
                  {search
                    ? "Try a different search term"
                    : "The library collection is empty"}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Title & Author</th>
                      <th>Category</th>
                      <th>Publisher</th>
                      <th>Year</th>
                      <th>Copies</th>
                      <th>Available</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((book, i) => {
                      const isReserved = reserved.has(book.book_id);
                      const isReserving = reserving === book.book_id;
                      const isUnavailable = !book.available_copies;

                      return (
                        <tr key={book.book_id}>
                          <td className="text-slate-600 text-xs font-mono">
                            {i + 1}
                          </td>
                          <td>
                            <div>
                              <p className="text-white font-semibold text-sm leading-tight">
                                {book.title}
                              </p>
                              <p className="text-slate-500 text-xs mt-0.5">
                                {book.author}
                              </p>
                            </div>
                          </td>
                          <td>
                            <span className="badge badge-blue">
                              {book.category || "—"}
                            </span>
                          </td>
                          <td className="text-slate-400 text-sm">
                            {book.publisher || "—"}
                          </td>
                          <td className="text-slate-500 text-sm">
                            {book.published_year || "—"}
                          </td>
                          <td className="text-center">
                            <span className="text-slate-300 font-semibold">
                              {book.total_copies ?? "—"}
                            </span>
                          </td>
                          <td className="text-center">
                            <span
                              className={`font-bold text-sm ${
                                book.available_copies > 3
                                  ? "text-emerald-400"
                                  : book.available_copies > 0
                                  ? "text-yellow-400"
                                  : "text-rose-400"
                              }`}
                            >
                              {book.available_copies ?? "—"}
                            </span>
                          </td>
                          <td>
                            <div className="flex items-center gap-2">
                              {isAdmin ? (
                                <>
                                  <button
                                    onClick={() => handleEdit(book)}
                                    className="p-2 rounded-lg hover:bg-blue-500/15 text-slate-500 hover:text-blue-400 transition-colors"
                                  >
                                    <Edit2 size={14} />
                                  </button>
                                  <button
                                    onClick={() => handleDelete(book.book_id)}
                                    disabled={deleting === book.book_id}
                                    className="p-2 rounded-lg hover:bg-rose-500/15 text-slate-500 hover:text-rose-400 transition-colors"
                                  >
                                    {deleting === book.book_id ? (
                                      <RefreshCw
                                        size={14}
                                        className="animate-spin"
                                      />
                                    ) : (
                                      <Trash2 size={14} />
                                    )}
                                  </button>
                                </>
                              ) : (
                                <button
                                  onClick={() =>
                                    !isReserved &&
                                    !isUnavailable &&
                                    handleReserve(book.book_id)
                                  }
                                  disabled={
                                    isUnavailable || isReserving || isReserved
                                  }
                                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                                  style={
                                    isReserved
                                      ? {
                                          backgroundColor: "#854d0e",
                                          border: "1px solid #ca8a04",
                                          color: "#fde047",
                                          cursor: "default",
                                        }
                                      : isUnavailable
                                      ? {
                                          backgroundColor:
                                            "rgba(255,255,255,0.05)",
                                          color: "#475569",
                                          cursor: "not-allowed",
                                        }
                                      : {
                                          background:
                                            "linear-gradient(135deg, #f5c842, #e6a817)",
                                          color: "#0a0e1a",
                                        }
                                  }
                                >
                                  {isReserving ? (
                                    <RefreshCw
                                      size={12}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <BookMarked size={12} />
                                  )}
                                  {isReserved
                                    ? "Reserved"
                                    : isUnavailable
                                    ? "Unavailable"
                                    : "Reserve"}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Summary footer */}
          {!loading && Array.isArray(filtered) && filtered.length > 0 && (
            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span>
                Showing {filtered.length} of {books.length} books
              </span>
              <span className="text-slate-600">
                {books.filter((b) => b.available_copies > 0).length} available ·{" "}
                {books.filter((b) => !b.available_copies).length} checked out
              </span>
            </div>
          )}
        </main>
      </div>

      {/* Book Modal */}
      {showModal && (
        <BookModal
          book={editBook}
          onClose={() => {
            setShowModal(false);
            setEditBook(null);
          }}
          onSaved={fetchBooks}
        />
      )}
    </div>
  );
};

export default Books;
