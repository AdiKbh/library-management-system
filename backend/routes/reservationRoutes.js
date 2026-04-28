// routes/reservationRoutes.js
const express = require('express');
const router = express.Router();
const { createReservation, getUserReservations, deleteReservation } = require('../controllers/reservationController');
const { authenticate, adminOrSelf } = require('../middleware/auth');

// POST /api/reservations
router.post('/', authenticate, createReservation);

// GET /api/reservations/user/:user_id
router.get('/user/:user_id', authenticate, adminOrSelf, getUserReservations);

// DELETE /api/reservations/:id
router.delete('/:id', authenticate, deleteReservation);

module.exports = router;
