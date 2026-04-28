// routes/bookRoutes.js
const express = require('express');
const router = express.Router();
const { createBook, getAllBooks, getBookById, updateBook, deleteBook } = require('../controllers/bookController');
const { authenticate, adminOnly } = require('../middleware/auth');

// POST /api/books → Admin only
router.post('/', authenticate, adminOnly, createBook);

// GET /api/books → Public (with ?search=&category= filter)
router.get('/', getAllBooks);

// GET /api/books/:id → Public
router.get('/:id', getBookById);

// PUT /api/books/:id → Admin only
router.put('/:id', authenticate, adminOnly, updateBook);

// DELETE /api/books/:id → Admin only
router.delete('/:id', authenticate, adminOnly, deleteBook);

module.exports = router;
