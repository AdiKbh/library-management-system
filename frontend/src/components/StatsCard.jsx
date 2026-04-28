import React from "react";

import { TrendingUp } from "lucide-react";

const gradients = {
  gold: "linear-gradient(135deg, #f5c842, #e8b923)",
  blue: "linear-gradient(135deg, #3b82f6, #6366f1)",
  teal: "linear-gradient(135deg, #14b8a6, #0ea5e9)",
  rose: "linear-gradient(135deg, #f43f5e, #ec4899)",
  purple: "linear-gradient(135deg, #8b5cf6, #6366f1)",
  green: "linear-gradient(135deg, #10b981, #059669)",
};

const glows = {
  gold: "rgba(245, 200, 66, 0.15)",
  blue: "rgba(99, 102, 241, 0.15)",
  teal: "rgba(20, 184, 166, 0.15)",
  rose: "rgba(244, 63, 94, 0.15)",
  purple: "rgba(139, 92, 246, 0.15)",
  green: "rgba(16, 185, 129, 0.15)",
};

// Safely coerce any value the API might return into something React can render
const safeDisplay = (value) => {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string" || typeof value === "number") return value;
  if (Array.isArray(value)) return value.length;
  if (typeof value === "object")
    return value.count ?? value.total ?? value.value ?? "—";
  return "—";
};

const StatsCard = ({
  icon: Icon,
  label,
  value,
  subtext,
  color = "blue",
  delay = 0,
}) => {
  const gradient = gradients[color] || gradients.blue;
  const glow = glows[color] || glows.blue;

  return (
    <div
      className="stat-card glass-card p-6 rounded-2xl cursor-default group"
      style={{ animation: `slideUp 0.5s ease ${delay}ms forwards`, opacity: 0 }}
    >
      {/* Icon */}
      <div className="flex items-start justify-between mb-5">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg"
          style={{ background: gradient, boxShadow: `0 4px 20px ${glow}` }}
        >
          <Icon size={22} className="text-white" style={{ color: "#fff" }} />
        </div>
        <div className="flex items-center gap-1 text-emerald-400 text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
          <TrendingUp size={12} />
          <span>Live</span>
        </div>
      </div>

      {/* Value */}
      <div className="mb-1.5">
        <p className="font-display text-3xl font-bold text-white tracking-tight">
          {safeDisplay(value)}
        </p>
      </div>

      {/* Label */}
      <p className="text-sm font-medium text-slate-400 leading-tight">
        {label}
      </p>

      {/* Subtext */}
      {subtext && <p className="text-xs text-slate-600 mt-1.5">{subtext}</p>}

      {/* Bottom accent line */}
      <div
        className="mt-4 h-0.5 rounded-full opacity-30 group-hover:opacity-60 transition-opacity"
        style={{ background: gradient }}
      />
    </div>
  );
};

export default StatsCard;
