import React, { useEffect, useState } from "react";

import {
  Activity,
  ArrowLeftRight,
  BookOpen,
  Clock,
  DollarSign,
  RefreshCw,
  Users,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import StatsCard from "../components/StatsCard";
import { getAdminDashboard } from "../services/api";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getAdminDashboard();
      setStats(res.data.data);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const statCards = stats
    ? [
        {
          icon: Users,
          label: "Total Members",
          value: stats.total_users,
          color: "blue",
          subtext: "Registered users",
        },
        {
          icon: BookOpen,
          label: "Total Books",
          value: stats.total_books,
          color: "gold",
          subtext: "In the collection",
        },
        {
          icon: ArrowLeftRight,
          label: "Transactions",
          value: stats.total_transactions,
          color: "teal",
          subtext: "All time",
        },
        {
          icon: Activity,
          label: "Active Loans",
          value: stats.active_loans,
          color: "purple",
          subtext: "Currently issued",
        },
        {
          icon: DollarSign,
          label: "Fines Collected",
          value: `₹${stats.total_fines_collected ?? 0}`,
          color: "green",
          subtext: "Revenue",
        },
      ]
    : [];

  return (
    <div className="flex min-h-screen" style={{ background: "#0a0e1a" }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Admin Dashboard" />

        <main className="flex-1 p-6 lg:p-8 space-y-8 page-enter overflow-auto">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Overview
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                Real-time library statistics · Updated{" "}
                {lastUpdated.toLocaleTimeString()}
              </p>
            </div>
            <button
              onClick={fetchData}
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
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

          {/* Recent Transactions */}
          <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-teal-gradient flex items-center justify-center">
                  <Clock size={14} className="text-white" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-white">
                    Recent Transactions
                  </h3>
                  <p className="text-xs text-slate-500">
                    Latest library activity
                  </p>
                </div>
              </div>
              <span className="badge badge-blue">Live</span>
            </div>

            <div className="overflow-x-auto">
              {stats?.recent_transactions?.length > 0 ? (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>User</th>
                      <th>Book</th>
                      <th>Type</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recent_transactions.map((tx, i) => (
                      <tr key={tx.id || i}>
                        <td className="font-mono text-xs text-slate-500">
                          #{tx.id}
                        </td>
                        <td className="text-white font-medium">
                          {tx.user_name || tx.user_id || "—"}
                        </td>
                        <td>{tx.book_title || tx.book_id || "—"}</td>
                        <td>
                          <span
                            className={`badge ${
                              tx.type === "issue" ? "badge-blue" : "badge-green"
                            }`}
                          >
                            {tx.type || "Issue"}
                          </span>
                        </td>
                        <td className="text-slate-500 text-xs">
                          {tx.date
                            ? new Date(tx.date).toLocaleDateString()
                            : "—"}
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              tx.status === "returned"
                                ? "badge-green"
                                : tx.status === "overdue"
                                ? "badge-red"
                                : "badge-yellow"
                            }`}
                          >
                            {tx.status || "Active"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="py-16 text-center">
                  <div className="w-14 h-14 rounded-2xl glass-card mx-auto mb-4 flex items-center justify-center">
                    <ArrowLeftRight size={22} className="text-slate-600" />
                  </div>
                  <p className="text-slate-500 font-medium">
                    No transactions yet
                  </p>
                  <p className="text-slate-600 text-sm mt-1">
                    Transaction history will appear here
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                label: "Add New Book",
                desc: "Expand the collection",
                icon: "📚",
                href: "/books",
                gradient: "linear-gradient(135deg, #1e2d57, #141d38)",
              },
              {
                label: "Manage Shelves",
                desc: "Organize your library",
                icon: "🗂️",
                href: "/shelves",
                gradient: "linear-gradient(135deg, #1a2547, #0f1629)",
              },
              {
                label: "View Transactions",
                desc: "Issue & return records",
                icon: "📋",
                href: "/transactions",
                gradient: "linear-gradient(135deg, #141d38, #0a0e1a)",
              },
            ].map((a) => (
              <a
                key={a.label}
                href={a.href}
                className="glass-card rounded-2xl p-5 border border-white/5 hover:border-white/10 transition-all group cursor-pointer"
                style={{ background: a.gradient }}
              >
                <span className="text-3xl block mb-3">{a.icon}</span>
                <p className="font-semibold text-white group-hover:text-gold-400 transition-colors">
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

export default AdminDashboard;
