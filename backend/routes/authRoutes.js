// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const { userLogin, adminLogin } = require('../controllers/authController');

// POST /api/auth/user-login  → validates role = 'user'
router.post('/user-login', userLogin);

// POST /api/auth/admin-login → validates role = 'admin'
router.post('/admin-login', adminLogin);

module.exports = router;
