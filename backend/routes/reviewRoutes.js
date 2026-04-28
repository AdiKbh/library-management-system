// routes/reviewRoutes.js
const express = require('express');
const router = express.Router();
const { createReview, getBookReviews, deleteReview } = require('../controllers/reviewController');
const { authenticate, adminOnly } = require('../middleware/auth');

// POST /api/reviews → Authenticated users
router.post('/', authenticate, createReview);

// GET /api/reviews/book/:book_id → Public
router.get('/book/:book_id', getBookReviews);

// DELETE /api/reviews/:id → Admin only
router.delete('/:id', authenticate, adminOnly, deleteReview);

module.exports = router;
