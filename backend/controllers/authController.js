// controllers/authController.js
// Handles user registration and login (admin + user)

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
require('dotenv').config();

// ─── Helper: Generate JWT Token ───────────────────────────────────────────────
const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// ─── Register User ────────────────────────────────────────────────────────────
// POST /api/users
const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone_number, role = 'user' } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    // Check if email already exists
    const existing = await query('SELECT user_id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const result = await query(
      `INSERT INTO users (name, email, password, phone_number, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING user_id, name, email, phone_number, role, created_at`,
      [name, email, hashedPassword, phone_number || null, role]
    );

    res.status(201).json({ success: true, message: 'User registered successfully.', data: result.rows[0] });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── User Login ───────────────────────────────────────────────────────────────
// POST /api/auth/user-login
const userLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password required.' });

    const result = await query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.role !== 'user')
      return res.status(403).json({ success: false, message: 'Access denied. Not a user account.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials.' });

    const token = generateToken({ user_id: user.user_id, email: user.email, role: user.role });

    res.json({
      success: true,
      message: 'User login successful.',
      token,
      user: { user_id: user.user_id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error('User login error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── Admin Login ──────────────────────────────────────────────────────────────
// POST /api/auth/admin-login
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password required.' });

    const result = await query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user) return res.status(404).json({ success: false, message: 'Admin not found.' });
    if (user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Access denied. Not an admin account.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials.' });

    const token = generateToken({ user_id: user.user_id, email: user.email, role: user.role });

    res.json({
      success: true,
      message: 'Admin login successful.',
      token,
      user: { user_id: user.user_id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error('Admin login error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { registerUser, userLogin, adminLogin };
