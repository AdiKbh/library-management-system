import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  ArrowLeftRight,
  Book as BookIcon,
  ChevronDown,
  Plus,
  Receipt,
  RefreshCw,
  User,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import API, {
  getBooks,
  getUsers,
  issueBook,
  returnBook,
} from "../services/api";

const SearchableSelect = ({
  label,
  options,
  value,
  onSelect,
  placeholder,
  displayKey,
  valueKey,
  secondaryKey,
  icon: Icon,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef(null);
  const dropdownRef = useRef(null);
  const [dropdownStyle, setDropdownStyle] = useState({});

  const selectedItem = options.find((opt) => opt[valueKey] === value);
  const displayValue = selectedItem ? selectedItem[displayKey] : "";

  // Recalculate dropdown position whenever it opens
  useEffect(() => {
    if (isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setDropdownStyle({
        position: "fixed",
        top: rect.bottom + 8,
        left: rect.left,
        width: rect.width,
        zIndex: 99999,
      });
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close on scroll, but NOT when the user is scrolling inside the dropdown itself
  useEffect(() => {
    if (!isOpen) return;
    const handleScroll = (e) => {
      if (dropdownRef.current && dropdownRef.current.contains(e.target)) return;
      setIsOpen(false);
      setSearch("");
    };
    window.addEventListener("scroll", handleScroll, true);
    return () => window.removeEventListener("scroll", handleScroll, true);
  }, [isOpen]);

  const filteredOptions = options.filter(
    (opt) =>
      opt[displayKey]?.toLowerCase().includes(search.toLowerCase()) ||
      (secondaryKey &&
        opt[secondaryKey]?.toLowerCase().includes(search.toLowerCase()))
  );

  const dropdown = isOpen
    ? createPortal(
        <div
          ref={dropdownRef}
          style={{ ...dropdownStyle, backgroundColor: "#0d1526" }}
          className="border border-white/10 rounded-xl shadow-2xl max-h-60 overflow-y-auto"
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map((opt) => (
              <div
                key={opt[valueKey]}
                className="px-4 py-3 cursor-pointer flex flex-col border-b border-white/5 last:border-none transition-colors"
                style={{ backgroundColor: "inherit" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor = "#1a2540")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = "inherit")
                }
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSelect(opt[valueKey]);
                  setIsOpen(false);
                  setSearch("");
                }}
              >
                <span className="text-sm font-medium text-white">
                  {opt[displayKey]}
                </span>
                {secondaryKey && (
                  <span className="text-xs text-slate-500">
                    {opt[secondaryKey]}
                  </span>
                )}
              </div>
            ))
          ) : (
            <div className="px-4 py-8 text-center">
              <p className="text-xs text-slate-500">No results found</p>
            </div>
          )}
        </div>,
        document.body
      )
    : null;

  return (
    <div className="flex-1 relative" ref={containerRef}>
      <label className="block text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2">
        {label}
      </label>
      <div
        className={`input-field flex items-center gap-2 cursor-text transition-all ${
          isOpen ? "border-[#f5c842] ring-2 ring-[#f5c842]/10" : ""
        }`}
        onClick={() => setIsOpen(true)}
      >
        {Icon && <Icon size={16} className="text-slate-500" />}
        <input
          type="text"
          className="bg-transparent border-none outline-none w-full text-sm placeholder:text-slate-600"
          placeholder={displayValue || placeholder}
          value={isOpen ? search : displayValue}
          onChange={(e) => setSearch(e.target.value)}
          onFocus={() => setIsOpen(true)}
        />
        <ChevronDown
          size={16}
          className={`text-slate-500 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </div>

      {dropdown}
    </div>
  );
};

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [issueForm, setIssueForm] = useState({ user_id: "", book_id: "" });
  const [issuing, setIssuing] = useState(false);
  const [returning, setReturning] = useState(null);
  const [toast, setToast] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [txRes, userRes, bookRes] = await Promise.all([
        API.get("/transactions"),
        getUsers(),
        getBooks(),
      ]);

      const txData = Array.isArray(txRes.data.data)
        ? txRes.data.data
        : Array.isArray(txRes.data)
        ? txRes.data
        : [];
      setTransactions(txData);

      setUsers(userRes.data.data || []);
      setBooks(bookRes.data.data || []);
    } catch (err) {
      console.error("Failed to fetch data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleIssue = async (e) => {
    e.preventDefault();
    if (!issueForm.user_id || !issueForm.book_id) {
      showToast("Please select both a user and a book", "error");
      return;
    }
    setIssuing(true);
    try {
      const res = await issueBook({
        user_id: Number(issueForm.user_id),
        book_id: Number(issueForm.book_id),
      });

      setTransactions((prev) => [
        {
          ...res.data.data,
          user_name: users.find((u) => u.user_id == issueForm.user_id)?.name,
          book_title: books.find((b) => b.book_id == issueForm.book_id)?.title,
        },
        ...prev,
      ]);
      fetchData();
      setIssueForm({ user_id: "", book_id: "" });
      showToast("Book issued successfully! 📚");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to issue book", "error");
    } finally {
      setIssuing(false);
    }
  };

  const handleReturn = async (id) => {
    setReturning(id);
    try {
      await returnBook(id);
      fetchData();
      showToast("Book returned successfully! ✓");
    } catch {
      showToast("Failed to process return", "error");
    } finally {
      setReturning(null);
    }
  };

  return (
    <div className="flex min-h-screen" style={{ background: "#0a0e1a" }}>
      <Sidebar />

      {toast && (
        <div
          className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl shadow-xl text-sm font-medium flex items-center gap-3
          ${
            toast.type === "error"
              ? "bg-rose-500/20 border border-rose-500/30 text-rose-300"
              : "bg-emerald-500/20 border border-emerald-500/30 text-emerald-300"
          }`}
        >
          <span>{toast.type === "error" ? "✗" : "✓"}</span>
          {toast.msg}
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Transactions" />
        <main className="flex-1 p-6 lg:p-8 space-y-6 page-enter">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Transaction Management
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                Issue and return books
              </p>
            </div>
          </div>

          {/* Issue book form */}
          <div className="glass-card rounded-2xl border border-white/5 p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 rounded-lg bg-teal-gradient flex items-center justify-center">
                <Plus size={14} className="text-white" />
              </div>
              <h3 className="font-display font-semibold text-white">
                Issue a Book
              </h3>
            </div>
            <form
              onSubmit={handleIssue}
              className="flex flex-col md:flex-row gap-4 items-end"
            >
              <SearchableSelect
                label="Select User"
                options={users}
                value={issueForm.user_id}
                onSelect={(id) => setIssueForm((f) => ({ ...f, user_id: id }))}
                placeholder="Search user name or email..."
                displayKey="name"
                valueKey="user_id"
                secondaryKey="email"
                icon={User}
              />

              <SearchableSelect
                label="Select Book"
                options={books.filter((b) => b.available_copies > 0)}
                value={issueForm.book_id}
                onSelect={(id) => setIssueForm((f) => ({ ...f, book_id: id }))}
                placeholder="Search book title or author..."
                displayKey="title"
                valueKey="book_id"
                secondaryKey="author"
                icon={BookIcon}
              />

              <button
                type="submit"
                disabled={issuing}
                className="btn-primary flex items-center justify-center gap-2 py-3 px-8 h-[46px] min-w-[160px] transition-all"
              >
                {issuing ? (
                  <RefreshCw size={14} className="animate-spin" />
                ) : (
                  <ArrowLeftRight size={14} />
                )}
                <span>Issue Book</span>
              </button>
            </form>
          </div>

          {/* Transactions table */}
          <div className="glass-card rounded-2xl border border-white/5 overflow-x-auto">
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-gradient flex items-center justify-center">
                  <Receipt size={14} className="text-white" />
                </div>
                <h3 className="font-display font-semibold text-white">
                  All Transactions
                </h3>
              </div>
              <button
                onClick={fetchData}
                className="btn-secondary flex items-center gap-2 text-xs"
              >
                <RefreshCw
                  size={12}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
            {loading ? (
              <div className="p-8 space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="h-14 bg-white/3 rounded-xl animate-pulse"
                  />
                ))}
              </div>
            ) : transactions.length === 0 ? (
              <div className="py-20 text-center">
                <div className="w-16 h-16 rounded-2xl glass-card mx-auto mb-4 flex items-center justify-center">
                  <Receipt size={28} className="text-slate-600" />
                </div>
                <p className="text-slate-400 font-medium">
                  No transactions found
                </p>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Book</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th>Return Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx, i) => {
                    const isReturned = !!tx.return_date;

                    return (
                      <tr key={tx.transaction_id || i}>
                        <td>#{tx.transaction_id}</td>
                        <td>{tx.user_name || tx.user_id}</td>
                        <td>{tx.book_title || tx.book_id}</td>
                        <td>
                          {tx.issue_date
                            ? new Date(tx.issue_date).toLocaleDateString()
                            : "—"}
                        </td>
                        <td>
                          {tx.due_date
                            ? new Date(tx.due_date).toLocaleDateString()
                            : "—"}
                        </td>
                        <td>
                          {tx.return_date
                            ? new Date(tx.return_date).toLocaleDateString()
                            : "—"}
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              isReturned ? "badge-green" : "badge-yellow"
                            }`}
                          >
                            {isReturned ? "Returned" : "Issued"}
                          </span>
                        </td>
                        <td>
                          {!isReturned && (
                            <button
                              onClick={() => handleReturn(tx.transaction_id)}
                              disabled={returning === tx.transaction_id}
                              className="btn-secondary text-xs flex items-center gap-1"
                            >
                              {returning === tx.transaction_id ? (
                                <RefreshCw size={10} className="animate-spin" />
                              ) : (
                                <ArrowLeftRight size={10} />
                              )}
                              Return
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Transactions;
