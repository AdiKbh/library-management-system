// server.js
// Library Management System - Entry Point

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth',         require('./routes/authRoutes'));
app.use('/api/users',        require('./routes/userRoutes'));
app.use('/api/books',        require('./routes/bookRoutes'));
app.use('/api/shelves',      require('./routes/shelfRoutes'));
app.use('/api/reservations', require('./routes/reservationRoutes'));
app.use('/api/transactions', require('./routes/transactionRoutes'));
app.use('/api/fines',        require('./routes/fineRoutes'));
app.use('/api/reviews',      require('./routes/reviewRoutes'));
app.use('/api/dashboard',    require('./routes/dashboardRoutes'));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '📚 Library Management System API is running',
    version: '1.0.0',
    endpoints: {
      auth:         '/api/auth',
      users:        '/api/users',
      books:        '/api/books',
      shelves:      '/api/shelves',
      reservations: '/api/reservations',
      transactions: '/api/transactions',
      fines:        '/api/fines',
      reviews:      '/api/reviews',
      dashboard:    '/api/dashboard',
    },
  });
});

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
