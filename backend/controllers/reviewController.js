// controllers/reviewController.js
// Reviews management

const { query } = require('../config/db');

// ─── CREATE Review ────────────────────────────────────────────────────────────
const createReview = async (req, res) => {
  try {
    const { user_id, book_id, rating, comment } = req.body;

    if (!user_id || !book_id || !rating)
      return res.status(400).json({ success: false, message: 'user_id, book_id, and rating are required.' });

    if (rating < 1 || rating > 5)
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5.' });

    // Check if user already reviewed this book
    const dupCheck = await query(
      'SELECT review_id FROM reviews WHERE user_id = $1 AND book_id = $2',
      [user_id, book_id]
    );
    if (dupCheck.rows.length > 0)
      return res.status(409).json({ success: false, message: 'You have already reviewed this book.' });

    const result = await query(
      `INSERT INTO reviews (user_id, book_id, rating, comment)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [user_id, book_id, rating, comment || null]
    );

    res.status(201).json({ success: true, message: 'Review submitted.', data: result.rows[0] });
  } catch (err) {
    console.error('Create review error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── GET Reviews for a Book ───────────────────────────────────────────────────
const getBookReviews = async (req, res) => {
  try {
    const { book_id } = req.params;
    const result = await query(
      `SELECT r.*, u.name AS reviewer_name
       FROM reviews r
       JOIN users u ON r.user_id = u.user_id
       WHERE r.book_id = $1
       ORDER BY r.created_at DESC`,
      [book_id]
    );

    // Average rating using SQL aggregation
    const avgResult = await query(
      'SELECT ROUND(AVG(rating)::NUMERIC, 2) AS average_rating, COUNT(*) AS total_reviews FROM reviews WHERE book_id = $1',
      [book_id]
    );

    res.json({
      success: true,
      average_rating: avgResult.rows[0].average_rating,
      total_reviews: parseInt(avgResult.rows[0].total_reviews),
      data: result.rows,
    });
  } catch (err) {
    console.error('Get reviews error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── DELETE Review ────────────────────────────────────────────────────────────
const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query(
      'DELETE FROM reviews WHERE review_id = $1 RETURNING review_id',
      [id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Review not found.' });

    res.json({ success: true, message: 'Review deleted.', data: result.rows[0] });
  } catch (err) {
    console.error('Delete review error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { createReview, getBookReviews, deleteReview };
