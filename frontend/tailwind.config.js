/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Playfair Display'", "Georgia", "serif"],
        body: ["'DM Sans'", "sans-serif"],
      },
      colors: {
        navy: {
          900: "#0a0e1a",
          800: "#0f1629",
          700: "#141d38",
          600: "#1a2547",
          500: "#1e2d57",
        },
        gold: {
          400: "#f5c842",
          500: "#e8b923",
          600: "#c99b0a",
        },
        slate2: {
          700: "#1e293b",
          600: "#334155",
          500: "#475569",
          400: "#64748b",
          300: "#94a3b8",
          200: "#cbd5e1",
          100: "#f1f5f9",
        },
      },
      backgroundImage: {
        "navy-gradient": "linear-gradient(135deg, #0a0e1a 0%, #141d38 50%, #0f1629 100%)",
        "card-gradient": "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
        "gold-gradient": "linear-gradient(135deg, #f5c842, #e8b923)",
        "blue-gradient": "linear-gradient(135deg, #3b82f6, #6366f1)",
        "teal-gradient": "linear-gradient(135deg, #14b8a6, #0ea5e9)",
        "rose-gradient": "linear-gradient(135deg, #f43f5e, #ec4899)",
        "purple-gradient": "linear-gradient(135deg, #8b5cf6, #6366f1)",
      },
      boxShadow: {
        "glow-gold": "0 0 30px rgba(245, 200, 66, 0.15)",
        "glow-blue": "0 0 30px rgba(99, 102, 241, 0.2)",
        "card": "0 4px 24px rgba(0,0,0,0.3)",
        "card-hover": "0 8px 40px rgba(0,0,0,0.4)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease forwards",
        "slide-up": "slideUp 0.4s ease forwards",
        "pulse-soft": "pulseSoft 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        slideUp: {
          from: { opacity: 0, transform: "translateY(20px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.7 },
        },
      },
    },
  },
  plugins: [],
}
