// routes/dashboardRoutes.js
const express = require('express');
const router = express.Router();
const { adminDashboard, userDashboard } = require('../controllers/dashboardController');
const { authenticate, adminOnly, adminOrSelf } = require('../middleware/auth');

// GET /api/dashboard/admin → Admin only
router.get('/admin', authenticate, adminOnly, adminDashboard);

// GET /api/dashboard/user/:user_id → Admin or self
router.get('/user/:user_id', authenticate, adminOrSelf, userDashboard);

module.exports = router;
