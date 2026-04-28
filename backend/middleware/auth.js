// middleware/auth.js
// JWT Authentication & Role-Based Authorization Middleware

const jwt = require('jsonwebtoken');
require('dotenv').config();

// ─── Verify JWT Token ────────────────────────────────────────────────────────
const authenticate = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Attach decoded payload { user_id, email, role }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

// ─── Admin Only ──────────────────────────────────────────────────────────────
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Access denied. Admins only.' });
  }
  next();
};

// ─── User Only ───────────────────────────────────────────────────────────────
const userOnly = (req, res, next) => {
  if (req.user.role !== 'user') {
    return res.status(403).json({ success: false, message: 'Access denied. Users only.' });
  }
  next();
};

// ─── Admin or Self (user can access their own data) ──────────────────────────
const adminOrSelf = (req, res, next) => {
  const requestedId = parseInt(req.params.user_id || req.params.id);
  if (req.user.role === 'admin' || req.user.user_id === requestedId) {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Access denied.' });
};

module.exports = { authenticate, adminOnly, userOnly, adminOrSelf };
