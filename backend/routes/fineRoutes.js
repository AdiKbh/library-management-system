// routes/fineRoutes.js
const express = require('express');
const router = express.Router();
const { createFine, getUserFines, payFine } = require('../controllers/fineController');
const { authenticate, adminOnly, adminOrSelf } = require('../middleware/auth');

// POST /api/fines → Admin only (manual fine creation)
router.post('/', authenticate, adminOnly, createFine);

// GET /api/fines/user/:user_id → Admin or self
router.get('/user/:user_id', authenticate, adminOrSelf, getUserFines);

// PUT /api/fines/pay/:id → Authenticated
router.put('/pay/:id', authenticate, payFine);

module.exports = router;
