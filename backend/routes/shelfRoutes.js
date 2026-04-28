// routes/shelfRoutes.js
const express = require('express');
const router = express.Router();
const { createShelf, getAllShelves, updateShelf, deleteShelf } = require('../controllers/shelfController');
const { authenticate, adminOnly } = require('../middleware/auth');

// POST /api/shelves → Admin only
router.post('/', authenticate, adminOnly, createShelf);

// GET /api/shelves → Authenticated users
router.get('/', authenticate, getAllShelves);

// PUT /api/shelves/:id → Admin only
router.put('/:id', authenticate, adminOnly, updateShelf);

// DELETE /api/shelves/:id → Admin only
router.delete('/:id', authenticate, adminOnly, deleteShelf);

module.exports = router;
