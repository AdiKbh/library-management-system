// controllers/reservationController.js
// Reservations management

const { query } = require('../config/db');

// ─── CREATE Reservation ───────────────────────────────────────────────────────
const createReservation = async (req, res) => {
  try {
    const { user_id, book_id } = req.body;

    if (!user_id || !book_id)
      return res.status(400).json({ success: false, message: 'user_id and book_id are required.' });

    // Check if book exists and has available copies
    const bookResult = await query(
      'SELECT available_copies FROM books WHERE book_id = $1',
      [book_id]
    );
    if (bookResult.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Book not found.' });

    if (bookResult.rows[0].available_copies <= 0)
      return res.status(400).json({ success: false, message: 'No available copies for reservation.' });

    // Check duplicate reservation
    const dupCheck = await query(
      `SELECT reservation_id FROM reservations
       WHERE user_id = $1 AND book_id = $2 AND expiry_date >= CURRENT_DATE`,
      [user_id, book_id]
    );
    if (dupCheck.rows.length > 0)
      return res.status(409).json({ success: false, message: 'Reservation already exists for this book.' });

    const result = await query(
      `INSERT INTO reservations (user_id, book_id)
       VALUES ($1, $2) RETURNING *`,
      [user_id, book_id]
    );

    res.status(201).json({ success: true, message: 'Reservation created.', data: result.rows[0] });
  } catch (err) {
    console.error('Create reservation error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── GET Reservations by User ─────────────────────────────────────────────────
const getUserReservations = async (req, res) => {
  try {
    const { user_id } = req.params;
    const result = await query(
      `SELECT r.*, b.title, b.author, b.category
       FROM reservations r
       JOIN books b ON r.book_id = b.book_id
       WHERE r.user_id = $1
       ORDER BY r.reservation_date DESC`,
      [user_id]
    );
    res.json({ success: true, count: result.rows.length, data: result.rows });
  } catch (err) {
    console.error('Get reservations error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── DELETE Reservation ───────────────────────────────────────────────────────
const deleteReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query(
      'DELETE FROM reservations WHERE reservation_id = $1 RETURNING reservation_id',
      [id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Reservation not found.' });

    res.json({ success: true, message: 'Reservation cancelled.', data: result.rows[0] });
  } catch (err) {
    console.error('Delete reservation error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { createReservation, getUserReservations, deleteReservation };
