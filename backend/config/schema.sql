-- ============================================================
-- Library Management System - PostgreSQL Schema
-- Run this file to initialize the database
-- ============================================================

-- Drop tables if they exist (for clean re-run)
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS fines CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS reservations CASCADE;
DROP TABLE IF EXISTS books CASCADE;
DROP TABLE IF EXISTS shelves CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================================
-- USERS TABLE
-- ============================================================
CREATE TABLE users (
  user_id     SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) UNIQUE NOT NULL,
  password    VARCHAR(255) NOT NULL,
  phone_number VARCHAR(20),
  role        VARCHAR(10) NOT NULL DEFAULT 'user'
                CHECK (role IN ('admin', 'user')),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- SHELVES TABLE
-- ============================================================
CREATE TABLE shelves (
  shelf_id      SERIAL PRIMARY KEY,
  shelf_number  VARCHAR(20) NOT NULL,
  section       VARCHAR(50) NOT NULL,
  floor         INTEGER NOT NULL CHECK (floor >= 0),
  capacity      INTEGER NOT NULL CHECK (capacity > 0)
);

-- ============================================================
-- BOOKS TABLE
-- ============================================================
CREATE TABLE books (
  book_id         SERIAL PRIMARY KEY,
  title           VARCHAR(255) NOT NULL,
  author          VARCHAR(150) NOT NULL,
  publisher       VARCHAR(150),
  published_year  INTEGER CHECK (published_year > 0),
  category        VARCHAR(100),
  language        VARCHAR(50) DEFAULT 'English',
  total_copies    INTEGER NOT NULL DEFAULT 1 CHECK (total_copies >= 0),
  available_copies INTEGER NOT NULL DEFAULT 1 CHECK (available_copies >= 0),
  shelf_id        INTEGER REFERENCES shelves(shelf_id) ON DELETE SET NULL
);

-- ============================================================
-- RESERVATIONS TABLE
-- ============================================================
CREATE TABLE reservations (
  reservation_id   SERIAL PRIMARY KEY,
  user_id          INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  book_id          INTEGER NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
  reservation_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date      DATE NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '7 days')
);

-- ============================================================
-- TRANSACTIONS TABLE
-- ============================================================
CREATE TABLE transactions (
  transaction_id  SERIAL PRIMARY KEY,
  user_id         INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  book_id         INTEGER NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
  issue_date      DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date        DATE NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '14 days'),
  return_date     DATE
);

-- ============================================================
-- FINES TABLE
-- ============================================================
CREATE TABLE fines (
  fine_id         SERIAL PRIMARY KEY,
  user_id         INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  transaction_id  INTEGER NOT NULL REFERENCES transactions(transaction_id) ON DELETE CASCADE,
  amount          NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
  fine_date       DATE NOT NULL DEFAULT CURRENT_DATE,
  paid_status     VARCHAR(10) NOT NULL DEFAULT 'unpaid'
                    CHECK (paid_status IN ('paid', 'unpaid'))
);

-- ============================================================
-- REVIEWS TABLE
-- ============================================================
CREATE TABLE reviews (
  review_id   SERIAL PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  book_id     INTEGER NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
  rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     TEXT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- INDEXES for performance
-- ============================================================
CREATE INDEX idx_books_category ON books(category);
CREATE INDEX idx_books_author ON books(author);
CREATE INDEX idx_transactions_user ON transactions(user_id);
CREATE INDEX idx_transactions_return ON transactions(return_date);
CREATE INDEX idx_fines_user ON fines(user_id);
CREATE INDEX idx_reservations_user ON reservations(user_id);

-- ============================================================
-- SEED: Default admin user (password: Admin@123)
-- ============================================================
INSERT INTO users (name, email, password, phone_number, role)
VALUES (
  'System Admin',
  'admin@library.com',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', -- Admin@123
  '9999999999',
  'admin'
);

COMMIT;
