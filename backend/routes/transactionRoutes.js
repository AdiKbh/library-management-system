// routes/transactionRoutes.js
const express = require('express');
const router = express.Router();
const { issueBook, returnBook, getAllTransactions, getUserTransactions } = require('../controllers/transactionController');
const { authenticate, adminOnly, adminOrSelf } = require('../middleware/auth');

// POST /api/transactions/issue → Admin only
router.post('/issue', authenticate, adminOnly, issueBook);

// PUT /api/transactions/return/:id → Admin only
router.put('/return/:id', authenticate, adminOnly, returnBook);

// GET /api/transactions → Admin only
router.get('/', authenticate, adminOnly, getAllTransactions);

// GET /api/transactions/user/:user_id → Admin or self
router.get('/user/:user_id', authenticate, adminOrSelf, getUserTransactions);

module.exports = router;
