// controllers/bookController.js
// CRUD operations for Books with search & category filter

const { query } = require('../config/db');

// ─── CREATE Book (Admin Only) ─────────────────────────────────────────────────
const createBook = async (req, res) => {
  try {
    const { title, author, publisher, published_year, category, language, total_copies, shelf_id } = req.body;

    if (!title || !author)
      return res.status(400).json({ success: false, message: 'Title and author are required.' });

    const copies = total_copies || 1;

    const result = await query(
      `INSERT INTO books (title, author, publisher, published_year, category, language, total_copies, available_copies, shelf_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8)
       RETURNING *`,
      [title, author, publisher || null, published_year || null, category || null,
       language || 'English', copies, shelf_id || null]
    );

    res.status(201).json({ success: true, message: 'Book created.', data: result.rows[0] });
  } catch (err) {
    console.error('Create book error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── GET All Books (with search + category filter) ────────────────────────────
const getAllBooks = async (req, res) => {
  try {
    const { search, category } = req.query;

    let sql = `
      SELECT b.*, s.shelf_number, s.section, s.floor
      FROM books b
      LEFT JOIN shelves s ON b.shelf_id = s.shelf_id
      WHERE 1=1
    `;
    const params = [];
    let idx = 1;

    // Search by title or author using SQL LIKE
    if (search) {
      sql += ` AND (b.title ILIKE $${idx} OR b.author ILIKE $${idx})`;
      params.push(`%${search}%`);
      idx++;
    }

    // Filter by category
    if (category) {
      sql += ` AND b.category ILIKE $${idx}`;
      params.push(`%${category}%`);
      idx++;
    }

    sql += ' ORDER BY b.book_id DESC';

    const result = await query(sql, params);
    res.json({ success: true, count: result.rows.length, data: result.rows });
  } catch (err) {
    console.error('Get books error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── GET Single Book ──────────────────────────────────────────────────────────
const getBookById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query(
      `SELECT b.*, s.shelf_number, s.section, s.floor
       FROM books b
       LEFT JOIN shelves s ON b.shelf_id = s.shelf_id
       WHERE b.book_id = $1`,
      [id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Book not found.' });

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Get book error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── UPDATE Book (Admin Only) ─────────────────────────────────────────────────
const updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, author, publisher, published_year, category, language, total_copies, available_copies, shelf_id } = req.body;

    const fields = [];
    const values = [];
    let idx = 1;

    if (title)            { fields.push(`title = $${idx++}`);            values.push(title); }
    if (author)           { fields.push(`author = $${idx++}`);           values.push(author); }
    if (publisher)        { fields.push(`publisher = $${idx++}`);        values.push(publisher); }
    if (published_year)   { fields.push(`published_year = $${idx++}`);   values.push(published_year); }
    if (category)         { fields.push(`category = $${idx++}`);         values.push(category); }
    if (language)         { fields.push(`language = $${idx++}`);         values.push(language); }
    if (total_copies !== undefined)     { fields.push(`total_copies = $${idx++}`);     values.push(total_copies); }
    if (available_copies !== undefined) { fields.push(`available_copies = $${idx++}`); values.push(available_copies); }
    if (shelf_id)         { fields.push(`shelf_id = $${idx++}`);         values.push(shelf_id); }

    if (fields.length === 0)
      return res.status(400).json({ success: false, message: 'No fields to update.' });

    values.push(id);
    const result = await query(
      `UPDATE books SET ${fields.join(', ')} WHERE book_id = $${idx} RETURNING *`,
      values
    );

    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Book not found.' });

    res.json({ success: true, message: 'Book updated.', data: result.rows[0] });
  } catch (err) {
    console.error('Update book error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── DELETE Book (Admin Only) ─────────────────────────────────────────────────
const deleteBook = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query(
      'DELETE FROM books WHERE book_id = $1 RETURNING book_id, title',
      [id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Book not found.' });

    res.json({ success: true, message: 'Book deleted.', data: result.rows[0] });
  } catch (err) {
    console.error('Delete book error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { createBook, getAllBooks, getBookById, updateBook, deleteBook };
