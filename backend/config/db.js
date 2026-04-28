// config/db.js
// PostgreSQL connection using node-postgres (pg)

const { Pool } = require('pg');
require('dotenv').config();

// Create a connection pool for efficient query handling
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'library_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  max: 20,                // Maximum number of clients in the pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test the connection on startup
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Error connecting to PostgreSQL:', err.message);
  } else {
    console.log('✅ PostgreSQL connected successfully');
    release();
  }
});

// Helper: execute a single query
const query = (text, params) => pool.query(text, params);

// Helper: get a client for transactions (BEGIN/COMMIT/ROLLBACK)
const getClient = () => pool.connect();

module.exports = { query, getClient, pool };
