-- ============================================================
--   LIBRARY MANAGEMENT SYSTEM — Complete SQL Setup File
--   Includes: Table Creation + Sample Data
--   Database: PostgreSQL
-- ============================================================

-- Drop existing tables (safe re-run)
DROP TABLE IF EXISTS reviews       CASCADE;
DROP TABLE IF EXISTS fines         CASCADE;
DROP TABLE IF EXISTS transactions  CASCADE;
DROP TABLE IF EXISTS reservations  CASCADE;
DROP TABLE IF EXISTS books         CASCADE;
DROP TABLE IF EXISTS shelves       CASCADE;
DROP TABLE IF EXISTS users         CASCADE;


-- ============================================================
-- 1. USERS
-- ============================================================
CREATE TABLE users (
  user_id      SERIAL PRIMARY KEY,
  name         VARCHAR(100)  NOT NULL,
  email        VARCHAR(150)  UNIQUE NOT NULL,
  password     VARCHAR(255)  NOT NULL,
  phone_number VARCHAR(20),
  role         VARCHAR(10)   NOT NULL DEFAULT 'user'
                 CHECK (role IN ('admin', 'user')),
  created_at   TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);


-- ============================================================
-- 2. SHELVES
-- ============================================================
CREATE TABLE shelves (
  shelf_id     SERIAL PRIMARY KEY,
  shelf_number VARCHAR(20)  NOT NULL,
  section      VARCHAR(50)  NOT NULL,
  floor        INTEGER      NOT NULL CHECK (floor >= 0),
  capacity     INTEGER      NOT NULL CHECK (capacity > 0)
);


-- ============================================================
-- 3. BOOKS
-- ============================================================
CREATE TABLE books (
  book_id          SERIAL PRIMARY KEY,
  title            VARCHAR(255) NOT NULL,
  author           VARCHAR(150) NOT NULL,
  publisher        VARCHAR(150),
  published_year   INTEGER      CHECK (published_year > 0),
  category         VARCHAR(100),
  language         VARCHAR(50)  DEFAULT 'English',
  total_copies     INTEGER      NOT NULL DEFAULT 1 CHECK (total_copies     >= 0),
  available_copies INTEGER      NOT NULL DEFAULT 1 CHECK (available_copies >= 0),
  shelf_id         INTEGER      REFERENCES shelves(shelf_id) ON DELETE SET NULL
);


-- ============================================================
-- 4. RESERVATIONS
-- ============================================================
CREATE TABLE reservations (
  reservation_id   SERIAL PRIMARY KEY,
  user_id          INTEGER NOT NULL REFERENCES users(user_id)  ON DELETE CASCADE,
  book_id          INTEGER NOT NULL REFERENCES books(book_id)  ON DELETE CASCADE,
  reservation_date DATE    NOT NULL DEFAULT CURRENT_DATE,
  expiry_date      DATE    NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '7 days')
);


-- ============================================================
-- 5. TRANSACTIONS
-- ============================================================
CREATE TABLE transactions (
  transaction_id SERIAL PRIMARY KEY,
  user_id        INTEGER NOT NULL REFERENCES users(user_id)  ON DELETE CASCADE,
  book_id        INTEGER NOT NULL REFERENCES books(book_id)  ON DELETE CASCADE,
  issue_date     DATE    NOT NULL DEFAULT CURRENT_DATE,
  due_date       DATE    NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '14 days'),
  return_date    DATE
);


-- ============================================================
-- 6. FINES
-- ============================================================
CREATE TABLE fines (
  fine_id        SERIAL PRIMARY KEY,
  user_id        INTEGER        NOT NULL REFERENCES users(user_id)        ON DELETE CASCADE,
  transaction_id INTEGER        NOT NULL REFERENCES transactions(transaction_id) ON DELETE CASCADE,
  amount         NUMERIC(10,2)  NOT NULL CHECK (amount >= 0),
  fine_date      DATE           NOT NULL DEFAULT CURRENT_DATE,
  paid_status    VARCHAR(10)    NOT NULL DEFAULT 'unpaid'
                   CHECK (paid_status IN ('paid', 'unpaid'))
);


-- ============================================================
-- 7. REVIEWS
-- ============================================================
CREATE TABLE reviews (
  review_id  SERIAL PRIMARY KEY,
  user_id    INTEGER   NOT NULL REFERENCES users(user_id)  ON DELETE CASCADE,
  book_id    INTEGER   NOT NULL REFERENCES books(book_id)  ON DELETE CASCADE,
  rating     INTEGER   NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment    TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_books_category       ON books(category);
CREATE INDEX idx_books_author         ON books(author);
CREATE INDEX idx_transactions_user    ON transactions(user_id);
CREATE INDEX idx_transactions_return  ON transactions(return_date);
CREATE INDEX idx_fines_user           ON fines(user_id);
CREATE INDEX idx_reservations_user    ON reservations(user_id);


-- ============================================================
-- ============================================================
--   SAMPLE DATA
-- ============================================================
-- ============================================================


-- ============================================================
-- USERS  (passwords are bcrypt hashes)
--   admin@library.com  →  Admin@123
--   all regular users  →  User@123
-- ============================================================
INSERT INTO users (name, email, password, phone_number, role) VALUES
  ('System Admin',    'admin@library.com',   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '9000000000', 'admin'),
  ('Arjun Sharma',    'arjun@example.com',   '$2a$10$wHT7De4yKRmDaVuXqW9YaOiGMQDyN2JpPQM3v45vAuOCFE9jYS7Aq', '9111111111', 'user'),
  ('Priya Nair',      'priya@example.com',   '$2a$10$wHT7De4yKRmDaVuXqW9YaOiGMQDyN2JpPQM3v45vAuOCFE9jYS7Aq', '9222222222', 'user'),
  ('Rahul Verma',     'rahul@example.com',   '$2a$10$wHT7De4yKRmDaVuXqW9YaOiGMQDyN2JpPQM3v45vAuOCFE9jYS7Aq', '9333333333', 'user'),
  ('Sneha Reddy',     'sneha@example.com',   '$2a$10$wHT7De4yKRmDaVuXqW9YaOiGMQDyN2JpPQM3v45vAuOCFE9jYS7Aq', '9444444444', 'user'),
  ('Kiran Patel',     'kiran@example.com',   '$2a$10$wHT7De4yKRmDaVuXqW9YaOiGMQDyN2JpPQM3v45vAuOCFE9jYS7Aq', '9555555555', 'user'),
  ('Divya Menon',     'divya@example.com',   '$2a$10$wHT7De4yKRmDaVuXqW9YaOiGMQDyN2JpPQM3v45vAuOCFE9jYS7Aq', '9666666666', 'user'),
  ('Aditya Kumar',    'aditya@example.com',  '$2a$10$wHT7De4yKRmDaVuXqW9YaOiGMQDyN2JpPQM3v45vAuOCFE9jYS7Aq', '9777777777', 'user'),
  ('Meena Iyer',      'meena@example.com',   '$2a$10$wHT7De4yKRmDaVuXqW9YaOiGMQDyN2JpPQM3v45vAuOCFE9jYS7Aq', '9888888888', 'user'),
  ('Rohit Joshi',     'rohit@example.com',   '$2a$10$wHT7De4yKRmDaVuXqW9YaOiGMQDyN2JpPQM3v45vAuOCFE9jYS7Aq', '9999999999', 'user');


-- ============================================================
-- SHELVES
-- ============================================================
INSERT INTO shelves (shelf_number, section, floor, capacity) VALUES
  ('A-01', 'Science & Technology',  1, 100),
  ('A-02', 'Science & Technology',  1, 100),
  ('B-01', 'Literature & Fiction',  1, 120),
  ('B-02', 'Literature & Fiction',  1, 120),
  ('C-01', 'History & Geography',   2,  80),
  ('C-02', 'History & Geography',   2,  80),
  ('D-01', 'Mathematics',           2,  90),
  ('D-02', 'Self-Help & Business',  2, 110),
  ('E-01', 'Children & Comics',     0, 150),
  ('E-02', 'Reference & Journals',  3,  60);


-- ============================================================
-- BOOKS
-- ============================================================
INSERT INTO books (title, author, publisher, published_year, category, language, total_copies, available_copies, shelf_id) VALUES
  -- Science & Technology
  ('The Art of Computer Programming',       'Donald Knuth',          'Addison-Wesley',    1968, 'Science & Technology', 'English', 4, 3, 1),
  ('Clean Code',                            'Robert C. Martin',      'Prentice Hall',     2008, 'Science & Technology', 'English', 5, 4, 1),
  ('Introduction to Algorithms',            'Cormen et al.',         'MIT Press',         2009, 'Science & Technology', 'English', 6, 5, 1),
  ('The Pragmatic Programmer',              'Andrew Hunt',           'Addison-Wesley',    1999, 'Science & Technology', 'English', 3, 2, 2),
  ('A Brief History of Time',               'Stephen Hawking',       'Bantam Books',      1988, 'Science & Technology', 'English', 5, 5, 2),
  ('The Gene: An Intimate History',         'Siddhartha Mukherjee',  'Scribner',          2016, 'Science & Technology', 'English', 3, 3, 2),

  -- Literature & Fiction
  ('To Kill a Mockingbird',                 'Harper Lee',            'J. B. Lippincott',  1960, 'Literature & Fiction',  'English', 7, 6, 3),
  ('1984',                                  'George Orwell',         'Secker & Warburg',  1949, 'Literature & Fiction',  'English', 6, 5, 3),
  ('The Great Gatsby',                      'F. Scott Fitzgerald',   'Scribner',          1925, 'Literature & Fiction',  'English', 5, 4, 3),
  ('Pride and Prejudice',                   'Jane Austen',           'T. Egerton',        1813, 'Literature & Fiction',  'English', 4, 4, 4),
  ('Harry Potter and the Sorcerers Stone',  'J.K. Rowling',          'Bloomsbury',        1997, 'Literature & Fiction',  'English', 8, 7, 4),
  ('The Alchemist',                         'Paulo Coelho',          'HarperCollins',     1988, 'Literature & Fiction',  'English', 6, 5, 4),

  -- History & Geography
  ('Sapiens: A Brief History of Humankind', 'Yuval Noah Harari',     'Harvill Secker',    2011, 'History & Geography',   'English', 5, 4, 5),
  ('Guns Germs and Steel',                  'Jared Diamond',         'W. W. Norton',      1997, 'History & Geography',   'English', 4, 3, 5),
  ('The Diary of a Young Girl',             'Anne Frank',            'Contact Publishing',1947, 'History & Geography',   'English', 6, 6, 6),
  ('India After Gandhi',                    'Ramachandra Guha',      'Picador',           2007, 'History & Geography',   'English', 3, 3, 6),

  -- Mathematics
  ('Mathematics for Class 12',              'R.D. Sharma',           'Dhanpat Rai',       2020, 'Mathematics',           'English', 10, 8, 7),
  ('Higher Engineering Mathematics',        'B.S. Grewal',           'Khanna Publishers', 2018, 'Mathematics',           'English',  8, 6, 7),
  ('Discrete Mathematics',                  'Kenneth Rosen',         'McGraw-Hill',       2011, 'Mathematics',           'English',  5, 5, 7),

  -- Self-Help & Business
  ('Atomic Habits',                         'James Clear',           'Avery Publishing',  2018, 'Self-Help & Business',  'English', 6, 5, 8),
  ('Think and Grow Rich',                   'Napoleon Hill',         'The Ralston Society',1937,'Self-Help & Business',  'English', 4, 4, 8),
  ('The Lean Startup',                      'Eric Ries',             'Crown Business',    2011, 'Self-Help & Business',  'English', 3, 2, 8),
  ('Zero to One',                           'Peter Thiel',           'Crown Business',    2014, 'Self-Help & Business',  'English', 4, 3, 8),

  -- Children & Comics
  ('The Little Prince',                     'Antoine de Saint',      'Reynal & Hitchcock',1943, 'Children & Comics',     'English', 8, 8, 9),
  ('Charlie and the Chocolate Factory',     'Roald Dahl',            'Allen & Unwin',     1964, 'Children & Comics',     'English', 6, 5, 9),

  -- Reference
  ('Oxford English Dictionary',             'Oxford University Press','Oxford UP',         2010, 'Reference & Journals',  'English', 3, 3, 10),
  ('Encyclopaedia Britannica Vol 1',        'Encyclopaedia Britannica','EB Inc.',          2007, 'Reference & Journals',  'English', 2, 2, 10);


-- ============================================================
-- TRANSACTIONS
-- (Mix of returned, active, and overdue)
-- ============================================================
INSERT INTO transactions (user_id, book_id, issue_date, due_date, return_date) VALUES
  -- Returned on time
  (2,  1,  CURRENT_DATE - 30, CURRENT_DATE - 16, CURRENT_DATE - 18),
  (3,  7,  CURRENT_DATE - 25, CURRENT_DATE - 11, CURRENT_DATE - 12),
  (4,  13, CURRENT_DATE - 20, CURRENT_DATE - 6,  CURRENT_DATE - 7),
  (5,  20, CURRENT_DATE - 18, CURRENT_DATE - 4,  CURRENT_DATE - 5),
  (6,  11, CURRENT_DATE - 15, CURRENT_DATE - 1,  CURRENT_DATE - 1),

  -- Returned late (will trigger fines below)
  (2,  8,  CURRENT_DATE - 40, CURRENT_DATE - 26, CURRENT_DATE - 20),  -- 6 days late
  (3,  2,  CURRENT_DATE - 35, CURRENT_DATE - 21, CURRENT_DATE - 15),  -- 6 days late
  (4,  17, CURRENT_DATE - 30, CURRENT_DATE - 16, CURRENT_DATE - 12),  -- 4 days late
  (7,  12, CURRENT_DATE - 28, CURRENT_DATE - 14, CURRENT_DATE - 10),  -- 4 days late

  -- Currently active (not returned yet)
  (5,  3,  CURRENT_DATE - 10, CURRENT_DATE + 4,  NULL),
  (6,  5,  CURRENT_DATE - 8,  CURRENT_DATE + 6,  NULL),
  (7,  14, CURRENT_DATE - 5,  CURRENT_DATE + 9,  NULL),
  (8,  21, CURRENT_DATE - 3,  CURRENT_DATE + 11, NULL),
  (9,  24, CURRENT_DATE - 2,  CURRENT_DATE + 12, NULL),

  -- Overdue (not returned, past due date)
  (2,  4,  CURRENT_DATE - 20, CURRENT_DATE - 6,  NULL),   -- 6 days overdue
  (3,  9,  CURRENT_DATE - 18, CURRENT_DATE - 4,  NULL),   -- 4 days overdue
  (10, 18, CURRENT_DATE - 22, CURRENT_DATE - 8,  NULL);   -- 8 days overdue


-- ============================================================
-- FINES
-- (For late returns: transactions 6, 7, 8, 9 above → IDs 6-9)
-- ============================================================
INSERT INTO fines (user_id, transaction_id, amount, fine_date, paid_status) VALUES
  (2, 6,  30.00, CURRENT_DATE - 20, 'paid'),    -- 6 days × ₹5
  (3, 7,  30.00, CURRENT_DATE - 15, 'paid'),    -- 6 days × ₹5
  (4, 8,  20.00, CURRENT_DATE - 12, 'unpaid'),  -- 4 days × ₹5
  (7, 9,  20.00, CURRENT_DATE - 10, 'unpaid');  -- 4 days × ₹5


-- ============================================================
-- RESERVATIONS
-- ============================================================
INSERT INTO reservations (user_id, book_id, reservation_date, expiry_date) VALUES
  (2,  6,  CURRENT_DATE - 2, CURRENT_DATE + 5),
  (3,  10, CURRENT_DATE - 1, CURRENT_DATE + 6),
  (4,  22, CURRENT_DATE,     CURRENT_DATE + 7),
  (5,  15, CURRENT_DATE - 3, CURRENT_DATE + 4),
  (8,  19, CURRENT_DATE,     CURRENT_DATE + 7),
  (9,  23, CURRENT_DATE - 1, CURRENT_DATE + 6);


-- ============================================================
-- REVIEWS
-- ============================================================
INSERT INTO reviews (user_id, book_id, rating, comment, created_at) VALUES
  (2,  1,  5, 'A must-read for every programmer. Legendary book.', CURRENT_TIMESTAMP - INTERVAL '25 days'),
  (3,  7,  5, 'An absolute classic. Deeply moving and powerful.', CURRENT_TIMESTAMP - INTERVAL '20 days'),
  (4,  13, 4, 'Eye-opening perspective on human history.', CURRENT_TIMESTAMP - INTERVAL '15 days'),
  (5,  20, 5, 'Changed the way I think about building habits!', CURRENT_TIMESTAMP - INTERVAL '12 days'),
  (6,  11, 5, 'Pure magic. Every page is a joy to read.', CURRENT_TIMESTAMP - INTERVAL '10 days'),
  (2,  8,  5, 'Terrifyingly relevant even today. Orwell was a genius.', CURRENT_TIMESTAMP - INTERVAL '8 days'),
  (3,  2,  4, 'Great principles for writing maintainable code.', CURRENT_TIMESTAMP - INTERVAL '6 days'),
  (4,  17, 3, 'Good reference book but quite dense for beginners.', CURRENT_TIMESTAMP - INTERVAL '5 days'),
  (7,  12, 5, 'Beautifully written. The Alchemist stays with you.', CURRENT_TIMESTAMP - INTERVAL '4 days'),
  (8,  5,  5, 'Hawking makes the cosmos feel personal. Brilliant.', CURRENT_TIMESTAMP - INTERVAL '3 days'),
  (9,  24, 4, 'Charming and whimsical. Great for all ages.', CURRENT_TIMESTAMP - INTERVAL '2 days'),
  (10, 22, 4, 'Practical and insightful. A solid startup guide.', CURRENT_TIMESTAMP - INTERVAL '1 day');


-- ============================================================
-- Update available_copies to reflect active transactions
-- (books currently issued and not returned)
-- ============================================================
UPDATE books SET available_copies = available_copies - 1 WHERE book_id = 3;   -- user 5
UPDATE books SET available_copies = available_copies - 1 WHERE book_id = 5;   -- user 6
UPDATE books SET available_copies = available_copies - 1 WHERE book_id = 14;  -- user 7
UPDATE books SET available_copies = available_copies - 1 WHERE book_id = 21;  -- user 8
UPDATE books SET available_copies = available_copies - 1 WHERE book_id = 24;  -- user 9
UPDATE books SET available_copies = available_copies - 1 WHERE book_id = 4;   -- user 2 (overdue)
UPDATE books SET available_copies = available_copies - 1 WHERE book_id = 9;   -- user 3 (overdue)
UPDATE books SET available_copies = available_copies - 1 WHERE book_id = 18;  -- user 10 (overdue)


-- ============================================================
-- VERIFICATION QUERIES (optional — run to check data)
-- ============================================================
-- SELECT * FROM users;
-- SELECT * FROM shelves;
-- SELECT * FROM books;
-- SELECT * FROM transactions;
-- SELECT * FROM fines;
-- SELECT * FROM reservations;
-- SELECT * FROM reviews;

-- Admin dashboard preview:
-- SELECT
--   (SELECT COUNT(*) FROM users WHERE role = 'user')                        AS total_users,
--   (SELECT COUNT(*) FROM books)                                             AS total_books,
--   (SELECT COUNT(*) FROM transactions)                                      AS total_transactions,
--   (SELECT COUNT(*) FROM transactions WHERE return_date IS NULL)            AS active_loans,
--   (SELECT COALESCE(SUM(amount),0) FROM fines WHERE paid_status = 'paid')  AS fines_collected;

COMMIT;