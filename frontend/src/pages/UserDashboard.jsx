import React, { useEffect, useState } from "react";

import {
  Activity,
  AlertTriangle,
  BookMarked,
  BookOpen,
  Calendar,
  CreditCard,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import StatsCard from "../components/StatsCard";
import { useAuth } from "../context/AuthContext";
import { getUserDashboard } from "../services/api";

const UserDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.user_id) {
      getUserDashboard(user.user_id)
        .then((res) => {
          const raw = res.data?.data ?? res.data ?? {};

          // API returns currently_borrowed_books and overdue_books as arrays,
          // total_books_borrowed / total_fines / reservation_count as numbers.
          setStats({
            total_books_borrowed: Number(raw.total_books_borrowed) || 0,
            currently_borrowed_books: Array.isArray(
              raw.currently_borrowed_books
            )
              ? raw.currently_borrowed_books.length
              : Number(raw.currently_borrowed_books) || 0,
            overdue_books: Array.isArray(raw.overdue_books)
              ? raw.overdue_books.length
              : Number(raw.overdue_books) || 0,
            total_fines: Number(raw.total_fines) || 0,
            pending_fines: Number(raw.pending_fines) || 0,
            reservation_count: Number(raw.reservation_count) || 0,
            recent_activity: Array.isArray(raw.recent_activity)
              ? raw.recent_activity
              : [],
          });
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  const statCards = stats
    ? [
        {
          icon: BookOpen,
          label: "Books Borrowed",
          value: stats.total_books_borrowed,
          color: "blue",
          subtext: "All time total",
        },
        {
          icon: BookMarked,
          label: "Currently Borrowed",
          value: stats.currently_borrowed_books,
          color: "teal",
          subtext: "In your hands",
        },
        {
          icon: AlertTriangle,
          label: "Overdue Books",
          value: stats.overdue_books,
          color: "rose",
          subtext: "Return ASAP",
        },
        {
          icon: CreditCard,
          label: "Total Fines",
          value: `Rs.${stats.total_fines}`,
          color: "gold",
          subtext: "Outstanding dues",
        },
        {
          icon: Calendar,
          label: "Reservations",
          value: stats.reservation_count,
          color: "purple",
          subtext: "Active holds",
        },
      ]
    : [];

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="flex min-h-screen" style={{ background: "#0a0e1a" }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="My Dashboard" />

        <main className="flex-1 p-6 lg:p-8 space-y-8 page-enter overflow-auto">
          {/* Welcome banner */}
          <div className="relative glass-card rounded-2xl p-6 overflow-hidden border border-white/5">
            <div
              className="absolute right-0 top-0 w-48 h-48 opacity-20 pointer-events-none"
              style={{
                background: "radial-gradient(circle, #3b82f6, transparent)",
                transform: "translate(30%, -30%)",
              }}
            />
            <div className="relative z-10">
              <p className="text-slate-500 text-sm">{greeting} 👋</p>
              <h2 className="font-display text-3xl font-bold text-white mt-1">
                {user?.name || "Reader"}
              </h2>
              <p className="text-slate-400 mt-2 max-w-md text-sm">
                {stats?.overdue_books > 0
                  ? `You have ${stats.overdue_books} overdue book(s). Please return them to avoid further fines.`
                  : "You're all caught up! Browse books to find your next great read."}
              </p>
            </div>

            {/* Reading progress bar */}
            <div className="mt-5 pt-4 border-t border-white/5">
              <div className="flex justify-between text-xs text-slate-500 mb-2">
                <span>Reading activity</span>
                <span>{stats?.currently_borrowed_books ?? 0} active</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000"
                  style={{
                    width: `${Math.min(
                      ((stats?.currently_borrowed_books ?? 0) / 5) * 100,
                      100
                    )}%`,
                    background: "linear-gradient(90deg, #3b82f6, #6366f1)",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Stats grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="glass-card rounded-2xl p-6 animate-pulse"
                >
                  <div className="w-12 h-12 bg-white/5 rounded-xl mb-5" />
                  <div className="h-8 bg-white/5 rounded w-16 mb-2" />
                  <div className="h-4 bg-white/5 rounded w-24" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {statCards.map((card, i) => (
                <StatsCard key={card.label} {...card} delay={i * 80} />
              ))}
            </div>
          )}

          {/* Recent activity */}
          <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
            <div className="flex items-center gap-3 px-6 py-5 border-b border-white/5">
              <div className="w-8 h-8 rounded-lg bg-blue-gradient flex items-center justify-center">
                <Activity size={14} className="text-white" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-white">
                  Recent Activity
                </h3>
                <p className="text-xs text-slate-500">
                  Your latest library interactions
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              {stats?.recent_activity?.length > 0 ? (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Book</th>
                      <th>Action</th>
                      <th>Issue Date</th>
                      <th>Due Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recent_activity.map((act, i) => {
                      const isReturned = !!act.return_date;
                      const isOverdue =
                        !isReturned &&
                        act.due_date &&
                        new Date(act.due_date) < new Date();
                      return (
                        <tr key={act.transaction_id || i}>
                          <td>
                            <p className="text-white font-medium text-sm">
                              {act.title || "—"}
                            </p>
                            {act.author && (
                              <p className="text-slate-500 text-xs mt-0.5">
                                {act.author}
                              </p>
                            )}
                          </td>
                          <td>
                            <span
                              className={`badge ${
                                isReturned ? "badge-green" : "badge-blue"
                              }`}
                            >
                              {isReturned ? "Returned" : "Borrowed"}
                            </span>
                          </td>
                          <td className="text-slate-500 text-xs">
                            {act.issue_date
                              ? new Date(act.issue_date).toLocaleDateString()
                              : "—"}
                          </td>
                          <td className="text-slate-500 text-xs">
                            {act.due_date
                              ? new Date(act.due_date).toLocaleDateString()
                              : "—"}
                          </td>
                          <td>
                            <span
                              className={`badge ${
                                isReturned
                                  ? "badge-green"
                                  : isOverdue
                                  ? "badge-red"
                                  : "badge-yellow"
                              }`}
                            >
                              {isReturned
                                ? "Returned"
                                : isOverdue
                                ? "Overdue"
                                : "Active"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <div className="py-16 text-center">
                  <div className="w-14 h-14 rounded-2xl glass-card mx-auto mb-4 flex items-center justify-center">
                    <BookOpen size={22} className="text-slate-600" />
                  </div>
                  <p className="text-slate-500 font-medium">No activity yet</p>
                  <p className="text-slate-600 text-sm mt-1">
                    Start by browsing and borrowing books
                  </p>
                  <a
                    href="/books"
                    className="inline-block mt-4 btn-primary text-sm px-5 py-2.5"
                  >
                    Browse Books
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Quick access */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                label: "Browse Books",
                desc: "Find your next read",
                icon: "📚",
                href: "/books",
              },
              {
                label: "My Reservations",
                desc: "Manage your holds",
                icon: "📌",
                href: "/reservations",
              },
              {
                label: "My Fines",
                desc: "View & pay dues",
                icon: "💳",
                href: "/fines",
              },
            ].map((a) => (
              <a
                key={a.label}
                href={a.href}
                className="glass-card rounded-2xl p-5 border border-white/5 hover:border-white/20 transition-all group cursor-pointer"
              >
                <span className="text-3xl block mb-3">{a.icon}</span>
                <p className="font-semibold text-white transition-colors">
                  {a.label}
                </p>
                <p className="text-xs text-slate-500 mt-1">{a.desc}</p>
              </a>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default UserDashboard;
