import React, { useEffect, useState } from "react";

import {
  BookMarked,
  BookOpen,
  Edit2,
  Filter,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";

import BookModal from "../components/BookModal";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import {
  createReservation,
  createReview,
  deleteBook,
  deleteReview,
  getBooks,
  getReviewsByBook,
} from "../services/api";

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

// ─── Star Display (read-only) ─────────────────────────────────────────────────
const StarDisplay = ({ rating, size = 13 }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((n) => (
      <Star
        key={n}
        size={size}
        fill={n <= rating ? "#f5c842" : "none"}
        stroke={n <= rating ? "#f5c842" : "#475569"}
        strokeWidth={1.5}
      />
    ))}
  </div>
);

// ─── Star Input (interactive) ─────────────────────────────────────────────────
const StarInput = ({ value, onChange }) => {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          className="transition-transform hover:scale-110 focus:outline-none"
        >
          <Star
            size={24}
            fill={n <= (hovered || value) ? "#f5c842" : "none"}
            stroke={n <= (hovered || value) ? "#f5c842" : "#475569"}
            strokeWidth={1.5}
          />
        </button>
      ))}
      <span className="ml-2 text-xs text-slate-500">
        {["", "Poor", "Fair", "Good", "Great", "Excellent"][hovered || value]}
      </span>
    </div>
  );
};

// ─── Reviews Drawer ───────────────────────────────────────────────────────────
const ReviewsDrawer = ({ book, user, isAdmin, onClose }) => {
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({ rating: 5, comment: "" });
  const [avgRating, setAvgRating] = useState(null);
  const [totalReviews, setTotalReviews] = useState(0);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchReviews = async () => {
    setLoadingReviews(true);
    try {
      const res = await getReviewsByBook(book.book_id);
      setReviews(Array.isArray(res.data.data) ? res.data.data : []);
      // Use backend-calculated aggregates
      setAvgRating(res.data.average_rating ?? null);
      setTotalReviews(res.data.total_reviews ?? 0);
    } catch {
      showToast("Failed to load reviews", "error");
    } finally {
      setLoadingReviews(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [book.book_id]);

  // Close on Escape key
  useEffect(() => {
    const handler = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleSubmit = async () => {
    if (!form.comment.trim()) {
      showToast("Please write a comment before submitting", "error");
      return;
    }
    if (!user?.user_id) return;
    setSubmitting(true);
    try {
      await createReview({
        book_id: book.book_id,
        user_id: user.user_id,
        rating: form.rating,
        comment: form.comment.trim(),
      });
      setForm({ rating: 5, comment: "" });
      showToast("Review submitted!");
      fetchReviews();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to submit review",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm("Delete this review?")) return;
    setDeletingId(reviewId);
    try {
      await deleteReview(reviewId);
      setReviews((prev) => prev.filter((r) => r.review_id !== reviewId));
      setTotalReviews((t) => Math.max(0, t - 1));
      showToast("Review deleted");
    } catch {
      showToast("Failed to delete review", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const userHasReviewed = reviews.some((r) => r.user_id === user?.user_id);

  // Rating distribution for bar chart
  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => Number(r.rating) === star).length,
  }));
  const maxCount = Math.max(...ratingCounts.map((r) => r.count), 1);

  return (
    <>
      <style>{`
        @keyframes drawerIn {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        .drawer-overlay { animation: fadeIn 0.2s ease; }
        .drawer-panel   { animation: drawerIn 0.3s cubic-bezier(0.32, 0.72, 0, 1); }
        .review-card { transition: background 0.2s; }
        .review-card:hover { background: rgba(255,255,255,0.06) !important; }
      `}</style>

      {/* Backdrop */}
      <div
        className="drawer-overlay fixed inset-0 z-50 flex justify-end"
        style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)" }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        {/* Panel */}
        <div
          className="drawer-panel relative w-full flex flex-col overflow-hidden"
          style={{
            maxWidth: "460px",
            height: "100%",
            background: "linear-gradient(180deg, #0d1424 0%, #0a0e1a 100%)",
            borderLeft: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          {/* ── Header ── */}
          <div
            className="flex-shrink-0 px-6 pt-6 pb-5 border-b"
            style={{ borderColor: "rgba(255,255,255,0.06)" }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-yellow-400 uppercase tracking-widest mb-1.5">
                  Book Reviews
                </p>
                <h3
                  className="text-white font-bold leading-snug"
                  style={{ fontSize: "17px" }}
                >
                  {book.title}
                </h3>
                <p className="text-slate-500 text-sm mt-0.5">{book.author}</p>
              </div>
              <button
                onClick={onClose}
                className="flex-shrink-0 p-2 rounded-xl text-slate-500 hover:text-white transition-colors"
                style={{ background: "rgba(255,255,255,0.05)" }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Rating summary */}
            {!loadingReviews && totalReviews > 0 && (
              <div
                className="mt-4 p-4 rounded-xl flex gap-5 items-center"
                style={{
                  background: "rgba(245,200,66,0.06)",
                  border: "1px solid rgba(245,200,66,0.12)",
                }}
              >
                {/* Big score */}
                <div className="text-center flex-shrink-0">
                  <p
                    className="text-yellow-400 font-bold"
                    style={{ fontSize: "36px", lineHeight: 1 }}
                  >
                    {Number(avgRating).toFixed(1)}
                  </p>
                  <StarDisplay
                    rating={Math.round(Number(avgRating))}
                    size={12}
                  />
                  <p className="text-slate-500 text-xs mt-1">
                    {totalReviews} review{totalReviews !== 1 ? "s" : ""}
                  </p>
                </div>

                {/* Distribution bars */}
                <div className="flex-1 space-y-1.5">
                  {ratingCounts.map(({ star, count }) => (
                    <div key={star} className="flex items-center gap-2">
                      <span className="text-slate-500 text-xs w-3 text-right">
                        {star}
                      </span>
                      <Star
                        size={9}
                        fill="#f5c842"
                        stroke="#f5c842"
                        className="flex-shrink-0"
                      />
                      <div
                        className="flex-1 h-1.5 rounded-full overflow-hidden"
                        style={{ background: "rgba(255,255,255,0.06)" }}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${(count / maxCount) * 100}%`,
                            background:
                              "linear-gradient(90deg, #f5c842, #e6a817)",
                          }}
                        />
                      </div>
                      <span className="text-slate-600 text-xs w-4">
                        {count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── Toast ── */}
          {toast && (
            <div
              className={`mx-4 mt-3 flex-shrink-0 px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2
              ${
                toast.type === "error"
                  ? "bg-rose-500/10 border border-rose-500/20 text-rose-300"
                  : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-300"
              }`}
            >
              <span>{toast.type === "error" ? "✗" : "✓"}</span>
              {toast.msg}
            </div>
          )}

          {/* ── Review list ── */}
          <div
            className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
            style={{
              scrollbarWidth: "thin",
              scrollbarColor: "rgba(255,255,255,0.08) transparent",
            }}
          >
            {loadingReviews ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="h-24 rounded-xl animate-pulse"
                    style={{ background: "rgba(255,255,255,0.04)" }}
                  />
                ))}
              </div>
            ) : reviews.length === 0 ? (
              <div className="py-16 flex flex-col items-center text-center">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                  style={{ background: "rgba(255,255,255,0.04)" }}
                >
                  <MessageSquare size={24} className="text-slate-600" />
                </div>
                <p className="text-slate-300 font-semibold">No reviews yet</p>
                <p className="text-slate-600 text-sm mt-1">
                  Be the first to share your thoughts
                </p>
              </div>
            ) : (
              reviews.map((review) => {
                const isOwn = review.user_id === user?.user_id;
                return (
                  <div
                    key={review.review_id}
                    className="review-card rounded-xl p-4"
                    style={{
                      background: isOwn
                        ? "rgba(245,200,66,0.05)"
                        : "rgba(255,255,255,0.03)",
                      border: `1px solid ${
                        isOwn
                          ? "rgba(245,200,66,0.12)"
                          : "rgba(255,255,255,0.05)"
                      }`,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        {/* Reviewer info row */}
                        <div className="flex items-center gap-2 flex-wrap mb-2">
                          {/* Avatar */}
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                            style={{
                              background: isOwn
                                ? "rgba(245,200,66,0.2)"
                                : "rgba(255,255,255,0.08)",
                              color: isOwn ? "#f5c842" : "#94a3b8",
                            }}
                          >
                            {(review.reviewer_name || "A")[0].toUpperCase()}
                          </div>
                          <span className="text-white text-sm font-semibold">
                            {review.reviewer_name || "Anonymous"}
                          </span>
                          {isOwn && (
                            <span
                              className="text-xs px-2 py-0.5 rounded-full font-bold"
                              style={{
                                background: "rgba(245,200,66,0.15)",
                                color: "#f5c842",
                              }}
                            >
                              You
                            </span>
                          )}
                          <StarDisplay
                            rating={Number(review.rating)}
                            size={11}
                          />
                        </div>

                        {/* Comment */}
                        <p className="text-slate-400 text-sm leading-relaxed">
                          {review.comment}
                        </p>

                        {/* Date */}
                        {review.created_at && (
                          <p className="text-slate-600 text-xs mt-2">
                            {new Date(review.created_at).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </p>
                        )}
                      </div>

                      {/* Delete button — own review OR admin */}
                      {(isOwn || isAdmin) && (
                        <button
                          onClick={() => handleDelete(review.review_id)}
                          disabled={deletingId === review.review_id}
                          className="flex-shrink-0 p-1.5 rounded-lg text-slate-600 hover:text-rose-400 transition-colors"
                          style={{ background: "rgba(255,255,255,0.04)" }}
                          title="Delete review"
                        >
                          {deletingId === review.review_id ? (
                            <RefreshCw size={12} className="animate-spin" />
                          ) : (
                            <Trash2 size={12} />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* ── Write review form ── */}
          {!isAdmin && (
            <div
              className="flex-shrink-0 border-t px-4 py-4 space-y-3"
              style={{ borderColor: "rgba(255,255,255,0.06)" }}
            >
              {userHasReviewed ? (
                <div
                  className="flex items-center justify-center gap-2 py-3 rounded-xl"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <Star size={13} fill="#f5c842" stroke="#f5c842" />
                  <p className="text-slate-500 text-sm">
                    You've already reviewed this book
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Write a Review
                  </p>

                  {/* Star input */}
                  <StarInput
                    value={form.rating}
                    onChange={(val) => setForm((f) => ({ ...f, rating: val }))}
                  />

                  {/* Comment textarea */}
                  <textarea
                    value={form.comment}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, comment: e.target.value }))
                    }
                    placeholder="Share your thoughts about this book…"
                    rows={3}
                    className="input-field w-full resize-none text-sm"
                    style={{ minHeight: "80px" }}
                  />

                  {/* Submit */}
                  <button
                    onClick={handleSubmit}
                    disabled={submitting || !form.comment.trim()}
                    className="btn-primary w-full flex items-center justify-center gap-2 text-sm"
                    style={
                      submitting || !form.comment.trim()
                        ? { opacity: 0.45, cursor: "not-allowed" }
                        : {}
                    }
                  >
                    {submitting ? (
                      <RefreshCw size={14} className="animate-spin" />
                    ) : (
                      <Star size={14} />
                    )}
                    {submitting ? "Submitting…" : "Submit Review"}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

// ─── Main Books Page ──────────────────────────────────────────────────────────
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
  const [selectedBook, setSelectedBook] = useState(null); // reviews drawer
  const [bookRatings, setBookRatings] = useState({}); // { book_id: { avg, total } }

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

  // Fetch avg ratings for all books in background after load
  useEffect(() => {
    if (books.length === 0) return;
    const fetchRatings = async () => {
      const results = await Promise.allSettled(
        books.map((b) => getReviewsByBook(b.book_id))
      );
      const map = {};
      results.forEach((r, i) => {
        if (r.status === "fulfilled") {
          map[books[i].book_id] = {
            avg: r.value.data.average_rating,
            total: r.value.data.total_reviews,
          };
        }
      });
      setBookRatings(map);
    };
    fetchRatings();
  }, [books]);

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

      {/* Global Toast */}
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
                      <th>Rating</th>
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

                          {/* ── Rating column ── */}
                          <td>
                            {bookRatings[book.book_id]?.total > 0 ? (
                              <button
                                onClick={() => setSelectedBook(book)}
                                className="flex flex-col items-start gap-0.5 group"
                                title="View reviews"
                              >
                                <StarDisplay
                                  rating={Math.round(
                                    Number(bookRatings[book.book_id].avg)
                                  )}
                                  size={11}
                                />
                                <span className="text-xs text-slate-500 group-hover:text-yellow-400 transition-colors">
                                  {Number(
                                    bookRatings[book.book_id].avg
                                  ).toFixed(1)}
                                  <span className="text-slate-600">
                                    {" "}
                                    ({bookRatings[book.book_id].total})
                                  </span>
                                </span>
                              </button>
                            ) : (
                              <span className="text-slate-700 text-xs">
                                No ratings
                              </span>
                            )}
                          </td>

                          <td>
                            <div className="flex items-center gap-1.5">
                              {/* Visible Rate & Review button */}
                              <button
                                onClick={() => setSelectedBook(book)}
                                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all"
                                style={{
                                  background: "rgba(245,200,66,0.1)",
                                  border: "1px solid rgba(245,200,66,0.2)",
                                  color: "#f5c842",
                                }}
                                title="Rate & review this book"
                              >
                                <Star
                                  size={11}
                                  fill="#f5c842"
                                  stroke="#f5c842"
                                />
                                {isAdmin ? "Reviews" : "Rate"}
                              </button>

                              {isAdmin ? (
                                <>
                                  <button
                                    onClick={() => handleEdit(book)}
                                    className="p-2 rounded-lg hover:bg-blue-500/15 text-slate-500 hover:text-blue-400 transition-colors"
                                    title="Edit book"
                                  >
                                    <Edit2 size={14} />
                                  </button>
                                  <button
                                    onClick={() => handleDelete(book.book_id)}
                                    disabled={deleting === book.book_id}
                                    className="p-2 rounded-lg hover:bg-rose-500/15 text-slate-500 hover:text-rose-400 transition-colors"
                                    title="Delete book"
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

      {/* Reviews Drawer */}
      {selectedBook && (
        <ReviewsDrawer
          book={selectedBook}
          user={user}
          isAdmin={isAdmin}
          onClose={() => setSelectedBook(null)}
        />
      )}
    </div>
  );
};

export default Books;
