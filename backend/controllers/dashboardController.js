// controllers/dashboardController.js
// Admin and User dashboard with SQL aggregation queries

const { query } = require('../config/db');

// ─── ADMIN DASHBOARD ──────────────────────────────────────────────────────────
// GET /api/dashboard/admin
const adminDashboard = async (req, res) => {
  try {
    // Run all aggregation queries in parallel for performance
    const [
      usersResult,
      booksResult,
      transactionsResult,
      activeLoansResult,
      finesResult,
      recentTxResult,
    ] = await Promise.all([
      // Total users (excluding admins)
      query(`SELECT COUNT(*) AS total_users FROM users WHERE role = 'user'`),

      // Total books
      query(`SELECT COUNT(*) AS total_books FROM books`),

      // Total transactions
      query(`SELECT COUNT(*) AS total_transactions FROM transactions`),

      // Active loans (books not yet returned)
      query(`SELECT COUNT(*) AS active_loans FROM transactions WHERE return_date IS NULL`),

      // Total fines collected (paid fines only)
      query(`SELECT COALESCE(SUM(amount), 0) AS total_fines_collected FROM fines WHERE paid_status = 'paid'`),

      // Recent 5 transactions
      query(
        `SELECT t.transaction_id, u.name AS user_name, b.title AS book_title,
                t.issue_date, t.due_date, t.return_date
         FROM transactions t
         JOIN users u ON t.user_id = u.user_id
         JOIN books b ON t.book_id = b.book_id
         ORDER BY t.issue_date DESC LIMIT 5`
      ),
    ]);

    res.json({
      success: true,
      data: {
        total_users: parseInt(usersResult.rows[0].total_users),
        total_books: parseInt(booksResult.rows[0].total_books),
        total_transactions: parseInt(transactionsResult.rows[0].total_transactions),
        active_loans: parseInt(activeLoansResult.rows[0].active_loans),
        total_fines_collected: parseFloat(finesResult.rows[0].total_fines_collected),
        recent_transactions: recentTxResult.rows,
      },
    });
  } catch (err) {
    console.error('Admin dashboard error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── USER DASHBOARD ───────────────────────────────────────────────────────────
// GET /api/dashboard/user/:user_id
const userDashboard = async (req, res) => {
  try {
    const { user_id } = req.params;

    const [
      totalBorrowedResult,
      currentlyBorrowedResult,
      overdueResult,
      finesResult,
      reservationResult,
      recentActivityResult,
    ] = await Promise.all([
      // Total books ever borrowed
      query(`SELECT COUNT(*) AS total_books_borrowed FROM transactions WHERE user_id = $1`, [user_id]),

      // Currently borrowed (not returned)
      query(
        `SELECT t.transaction_id, b.title, b.author, t.issue_date, t.due_date
         FROM transactions t
         JOIN books b ON t.book_id = b.book_id
         WHERE t.user_id = $1 AND t.return_date IS NULL`,
        [user_id]
      ),

      // Overdue books
      query(
        `SELECT t.transaction_id, b.title, t.due_date,
                (CURRENT_DATE - t.due_date) AS days_overdue
         FROM transactions t
         JOIN books b ON t.book_id = b.book_id
         WHERE t.user_id = $1 AND t.return_date IS NULL AND t.due_date < CURRENT_DATE`,
        [user_id]
      ),

      // Total fines (paid + unpaid)
      query(
        `SELECT COALESCE(SUM(amount), 0) AS total_fines,
                COALESCE(SUM(CASE WHEN paid_status = 'unpaid' THEN amount ELSE 0 END), 0) AS pending_fines
         FROM fines WHERE user_id = $1`,
        [user_id]
      ),

      // Active reservations
      query(
        `SELECT COUNT(*) AS reservation_count FROM reservations
         WHERE user_id = $1 AND expiry_date >= CURRENT_DATE`,
        [user_id]
      ),

      // Last 5 transactions (recent activity)
      query(
        `SELECT t.transaction_id, b.title, b.author, t.issue_date, t.due_date, t.return_date
         FROM transactions t
         JOIN books b ON t.book_id = b.book_id
         WHERE t.user_id = $1
         ORDER BY t.issue_date DESC LIMIT 5`,
        [user_id]
      ),
    ]);

    res.json({
      success: true,
      data: {
        total_books_borrowed: parseInt(totalBorrowedResult.rows[0].total_books_borrowed),
        currently_borrowed_books: currentlyBorrowedResult.rows,
        overdue_books: overdueResult.rows,
        total_fines: parseFloat(finesResult.rows[0].total_fines),
        pending_fines: parseFloat(finesResult.rows[0].pending_fines),
        reservation_count: parseInt(reservationResult.rows[0].reservation_count),
        recent_activity: recentActivityResult.rows,
      },
    });
  } catch (err) {
    console.error('User dashboard error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { adminDashboard, userDashboard };
