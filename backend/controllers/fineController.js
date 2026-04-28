// controllers/fineController.js
// Fines management

const { query } = require('../config/db');

// ─── CREATE Fine (Manual) ─────────────────────────────────────────────────────
const createFine = async (req, res) => {
  try {
    const { user_id, transaction_id, amount } = req.body;

    if (!user_id || !transaction_id || !amount)
      return res.status(400).json({ success: false, message: 'user_id, transaction_id, and amount are required.' });

    const result = await query(
      `INSERT INTO fines (user_id, transaction_id, amount)
       VALUES ($1, $2, $3) RETURNING *`,
      [user_id, transaction_id, amount]
    );

    res.status(201).json({ success: true, message: 'Fine created.', data: result.rows[0] });
  } catch (err) {
    console.error('Create fine error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── GET Fines by User ────────────────────────────────────────────────────────
const getUserFines = async (req, res) => {
  try {
    const { user_id } = req.params;
    const result = await query(
      `SELECT f.*, b.title AS book_title, t.issue_date, t.due_date, t.return_date
       FROM fines f
       JOIN transactions t ON f.transaction_id = t.transaction_id
       JOIN books b ON t.book_id = b.book_id
       WHERE f.user_id = $1
       ORDER BY f.fine_date DESC`,
      [user_id]
    );
    res.json({ success: true, count: result.rows.length, data: result.rows });
  } catch (err) {
    console.error('Get fines error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── PAY Fine ─────────────────────────────────────────────────────────────────
const payFine = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query(
      `UPDATE fines SET paid_status = 'paid'
       WHERE fine_id = $1 AND paid_status = 'unpaid'
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Fine not found or already paid.' });

    res.json({ success: true, message: 'Fine marked as paid.', data: result.rows[0] });
  } catch (err) {
    console.error('Pay fine error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { createFine, getUserFines, payFine };
