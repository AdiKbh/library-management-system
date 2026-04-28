// routes/userRoutes.js
const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, updateUser, deleteUser } = require('../controllers/userController');
const { registerUser } = require('../controllers/authController');
const { authenticate, adminOnly, adminOrSelf } = require('../middleware/auth');

// POST /api/users → Register new user (public)
router.post('/', registerUser);

// GET /api/users → Admin only
router.get('/', authenticate, adminOnly, getAllUsers);

// GET /api/users/:id → Admin or the user themselves
router.get('/:id', authenticate, adminOrSelf, getUserById);

// PUT /api/users/:id → Admin or the user themselves
router.put('/:id', authenticate, adminOrSelf, updateUser);

// DELETE /api/users/:id → Admin only
router.delete('/:id', authenticate, adminOnly, deleteUser);

module.exports = router;
