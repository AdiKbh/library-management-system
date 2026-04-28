// controllers/shelfController.js
// CRUD operations for Shelves

const { query } = require('../config/db');

// ─── CREATE Shelf ─────────────────────────────────────────────────────────────
const createShelf = async (req, res) => {
  try {
    const { shelf_number, section, floor, capacity } = req.body;

    if (!shelf_number || !section || floor === undefined || !capacity)
      return res.status(400).json({ success: false, message: 'All shelf fields are required.' });

    const result = await query(
      `INSERT INTO shelves (shelf_number, section, floor, capacity)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [shelf_number, section, floor, capacity]
    );

    res.status(201).json({ success: true, message: 'Shelf created.', data: result.rows[0] });
  } catch (err) {
    console.error('Create shelf error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── GET All Shelves ──────────────────────────────────────────────────────────
const getAllShelves = async (req, res) => {
  try {
    const result = await query(
      `SELECT s.*, COUNT(b.book_id) AS books_on_shelf
       FROM shelves s
       LEFT JOIN books b ON s.shelf_id = b.shelf_id
       GROUP BY s.shelf_id
       ORDER BY s.floor, s.shelf_number`
    );
    res.json({ success: true, count: result.rows.length, data: result.rows });
  } catch (err) {
    console.error('Get shelves error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── UPDATE Shelf ─────────────────────────────────────────────────────────────
const updateShelf = async (req, res) => {
  try {
    const { id } = req.params;
    const { shelf_number, section, floor, capacity } = req.body;

    const fields = [];
    const values = [];
    let idx = 1;

    if (shelf_number) { fields.push(`shelf_number = $${idx++}`); values.push(shelf_number); }
    if (section)      { fields.push(`section = $${idx++}`);      values.push(section); }
    if (floor !== undefined) { fields.push(`floor = $${idx++}`); values.push(floor); }
    if (capacity)     { fields.push(`capacity = $${idx++}`);     values.push(capacity); }

    if (fields.length === 0)
      return res.status(400).json({ success: false, message: 'No fields to update.' });

    values.push(id);
    const result = await query(
      `UPDATE shelves SET ${fields.join(', ')} WHERE shelf_id = $${idx} RETURNING *`,
      values
    );

    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Shelf not found.' });

    res.json({ success: true, message: 'Shelf updated.', data: result.rows[0] });
  } catch (err) {
    console.error('Update shelf error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── DELETE Shelf ─────────────────────────────────────────────────────────────
const deleteShelf = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query(
      'DELETE FROM shelves WHERE shelf_id = $1 RETURNING shelf_id, shelf_number',
      [id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Shelf not found.' });

    res.json({ success: true, message: 'Shelf deleted.', data: result.rows[0] });
  } catch (err) {
    console.error('Delete shelf error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { createShelf, getAllShelves, updateShelf, deleteShelf };
