// controllers/transactionController.js
// Issue & Return books with SQL transactions and fine calculation

const { query, getClient } = require('../config/db');

const FINE_PER_DAY = 5.00; // ₹5 per day overdue

// ─── ISSUE Book ───────────────────────────────────────────────────────────────
// POST /api/transactions/issue
const issueBook = async (req, res) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const { user_id, book_id, due_days = 14 } = req.body;
    if (!user_id || !book_id)
      return res.status(400).json({ success: false, message: 'user_id and book_id are required.' });

    // Check available copies (with row lock for concurrent safety)
    const bookResult = await client.query(
      'SELECT book_id, title, available_copies FROM books WHERE book_id = $1 FOR UPDATE',
      [book_id]
    );

    if (bookResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Book not found.' });
    }

    if (bookResult.rows[0].available_copies <= 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'No available copies to issue.' });
    }

    // Decrease available_copies
    await client.query(
      'UPDATE books SET available_copies = available_copies - 1 WHERE book_id = $1',
      [book_id]
    );

    // Create transaction record
    const txResult = await client.query(
      `INSERT INTO transactions (user_id, book_id, due_date)
       VALUES ($1, $2, CURRENT_DATE + $3::INTEGER)
       RETURNING *`,
      [user_id, book_id, due_days]
    );

    await client.query('COMMIT');
    res.status(201).json({ success: true, message: 'Book issued successfully.', data: txResult.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Issue book error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  } finally {
    client.release();
  }
};

// ─── RETURN Book ──────────────────────────────────────────────────────────────
// PUT /api/transactions/return/:id
const returnBook = async (req, res) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const { id } = req.params; // transaction_id

    // Get transaction details
    const txResult = await client.query(
      `SELECT * FROM transactions WHERE transaction_id = $1 FOR UPDATE`,
      [id]
    );

    if (txResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    const tx = txResult.rows[0];

    if (tx.return_date) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Book already returned.' });
    }

    // Set return date to today
    const returnResult = await client.query(
      `UPDATE transactions SET return_date = CURRENT_DATE
       WHERE transaction_id = $1
       RETURNING *`,
      [id]
    );

    // Increase available_copies
    await client.query(
      'UPDATE books SET available_copies = available_copies + 1 WHERE book_id = $1',
      [tx.book_id]
    );

    let fineRecord = null;

    // Check if overdue: return_date > due_date → create fine
    const overdueResult = await client.query(
      `SELECT (CURRENT_DATE - due_date) AS overdue_days
       FROM transactions WHERE transaction_id = $1`,
      [id]
    );
    const overdueDays = parseInt(overdueResult.rows[0].overdue_days);

    if (overdueDays > 0) {
      const fineAmount = overdueDays * FINE_PER_DAY;

      const fineResult = await client.query(
        `INSERT INTO fines (user_id, transaction_id, amount)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [tx.user_id, id, fineAmount]
      );
      fineRecord = fineResult.rows[0];
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: fineRecord
        ? `Book returned with a fine of ₹${fineRecord.amount} for ${overdueDays} overdue day(s).`
        : 'Book returned successfully. No fine.',
      data: { transaction: returnResult.rows[0], fine: fineRecord },
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Return book error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  } finally {
    client.release();
  }
};

// ─── GET All Transactions (Admin) ─────────────────────────────────────────────
const getAllTransactions = async (req, res) => {
  try {
    const result = await query(
      `SELECT t.*, u.name AS user_name, u.email, b.title AS book_title, b.author
       FROM transactions t
       JOIN users u ON t.user_id = u.user_id
       JOIN books b ON t.book_id = b.book_id
       ORDER BY t.issue_date DESC`
    );
    res.json({ success: true, count: result.rows.length, data: result.rows });
  } catch (err) {
    console.error('Get transactions error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── GET Transactions by User ─────────────────────────────────────────────────
const getUserTransactions = async (req, res) => {
  try {
    const { user_id } = req.params;
    const result = await query(
      `SELECT t.*, b.title AS book_title, b.author, b.category
       FROM transactions t
       JOIN books b ON t.book_id = b.book_id
       WHERE t.user_id = $1
       ORDER BY t.issue_date DESC`,
      [user_id]
    );
    res.json({ success: true, count: result.rows.length, data: result.rows });
  } catch (err) {
    console.error('Get user transactions error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { issueBook, returnBook, getAllTransactions, getUserTransactions };
