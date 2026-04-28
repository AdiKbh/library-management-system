// controllers/userController.js
// CRUD operations for Users

const bcrypt = require('bcryptjs');
const { query } = require('../config/db');

// ─── GET All Users (Admin Only) ───────────────────────────────────────────────
const getAllUsers = async (req, res) => {
  try {
    const result = await query(
      `SELECT user_id, name, email, phone_number, role, created_at, updated_at
       FROM users ORDER BY created_at DESC`
    );
    res.json({ success: true, count: result.rows.length, data: result.rows });
  } catch (err) {
    console.error('Get users error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── GET Single User ──────────────────────────────────────────────────────────
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query(
      `SELECT user_id, name, email, phone_number, role, created_at, updated_at
       FROM users WHERE user_id = $1`,
      [id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'User not found.' });

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Get user error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── UPDATE User ──────────────────────────────────────────────────────────────
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone_number, password } = req.body;

    // Build dynamic update fields
    const fields = [];
    const values = [];
    let idx = 1;

    if (name)         { fields.push(`name = $${idx++}`);         values.push(name); }
    if (email)        { fields.push(`email = $${idx++}`);        values.push(email); }
    if (phone_number) { fields.push(`phone_number = $${idx++}`); values.push(phone_number); }
    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      fields.push(`password = $${idx++}`);
      values.push(hashed);
    }

    if (fields.length === 0)
      return res.status(400).json({ success: false, message: 'No fields to update.' });

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const result = await query(
      `UPDATE users SET ${fields.join(', ')} WHERE user_id = $${idx}
       RETURNING user_id, name, email, phone_number, role, updated_at`,
      values
    );

    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'User not found.' });

    res.json({ success: true, message: 'User updated.', data: result.rows[0] });
  } catch (err) {
    console.error('Update user error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─── DELETE User (Admin Only) ─────────────────────────────────────────────────
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query(
      'DELETE FROM users WHERE user_id = $1 RETURNING user_id, name',
      [id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'User not found.' });

    res.json({ success: true, message: 'User deleted.', data: result.rows[0] });
  } catch (err) {
    console.error('Delete user error:', err.message);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
