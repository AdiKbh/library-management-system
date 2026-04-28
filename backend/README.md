# 📚 Library Management System (LMS) Backend

A complete, production-ready REST API backend built with **Node.js**, **Express**, and **PostgreSQL** using raw SQL queries (no ORM).

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| Node.js + Express | Web server & REST API |
| PostgreSQL | Relational database |
| pg (node-postgres) | Database driver |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT authentication |
| dotenv | Environment variables |

---

## 📁 Project Structure

```
lms-backend/
├── config/
│   ├── db.js           # PostgreSQL connection pool
│   └── schema.sql      # Database schema + seed data
├── controllers/
│   ├── authController.js
│   ├── userController.js
│   ├── bookController.js
│   ├── shelfController.js
│   ├── reservationController.js
│   ├── transactionController.js
│   ├── fineController.js
│   ├── reviewController.js
│   └── dashboardController.js
├── middleware/
│   └── auth.js         # JWT + role-based authorization
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── bookRoutes.js
│   ├── shelfRoutes.js
│   ├── reservationRoutes.js
│   ├── transactionRoutes.js
│   ├── fineRoutes.js
│   ├── reviewRoutes.js
│   └── dashboardRoutes.js
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

---

## 🚀 Setup & Installation

### 1. Clone / Extract the project
```bash
cd lms-backend
npm install
```

### 2. Set up PostgreSQL Database
```bash
# Create database
psql -U postgres -c "CREATE DATABASE library_db;"

# Run schema (creates all tables + seeds admin user)
psql -U postgres -d library_db -f config/schema.sql
```

### 3. Configure Environment Variables
```bash
cp .env.example .env
# Edit .env with your DB credentials and JWT secret
```

### 4. Start the Server
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server runs on: `http://localhost:5000`

---

## 🔐 Authentication

### Default Admin Credentials (from seed)
- **Email:** `admin@library.com`
- **Password:** `Admin@123`

### Token Usage
Include JWT token in all protected requests:
```
Authorization: Bearer <your_token>
```

---

## 🌐 API Reference

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/user-login` | Public | Login as user |
| POST | `/api/auth/admin-login` | Public | Login as admin |

### Users
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/users` | Public | Register |
| GET | `/api/users` | Admin | Get all users |
| GET | `/api/users/:id` | Admin/Self | Get user |
| PUT | `/api/users/:id` | Admin/Self | Update user |
| DELETE | `/api/users/:id` | Admin | Delete user |

### Books
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/books` | Admin | Add book |
| GET | `/api/books` | Public | Get all books (supports `?search=&category=`) |
| GET | `/api/books/:id` | Public | Get book |
| PUT | `/api/books/:id` | Admin | Update book |
| DELETE | `/api/books/:id` | Admin | Delete book |

### Shelves
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/shelves` | Admin |
| GET | `/api/shelves` | Auth |
| PUT | `/api/shelves/:id` | Admin |
| DELETE | `/api/shelves/:id` | Admin |

### Reservations
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/reservations` | Auth |
| GET | `/api/reservations/user/:user_id` | Admin/Self |
| DELETE | `/api/reservations/:id` | Auth |

### Transactions
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/transactions/issue` | Admin |
| PUT | `/api/transactions/return/:id` | Admin |
| GET | `/api/transactions` | Admin |
| GET | `/api/transactions/user/:user_id` | Admin/Self |

### Fines
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/fines` | Admin |
| GET | `/api/fines/user/:user_id` | Admin/Self |
| PUT | `/api/fines/pay/:id` | Auth |

### Reviews
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/reviews` | Auth |
| GET | `/api/reviews/book/:book_id` | Public |
| DELETE | `/api/reviews/:id` | Admin |

### Dashboard
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/dashboard/admin` | Admin |
| GET | `/api/dashboard/user/:user_id` | Admin/Self |

---

## 💡 Business Logic

- **Issue Book:** Checks `available_copies > 0`, decrements on issue (uses SQL transaction with `BEGIN/COMMIT/ROLLBACK`)
- **Return Book:** Increments `available_copies`, auto-creates fine if `return_date > due_date` (₹5/day)
- **Fine Rate:** ₹5.00 per overdue day (configurable in `transactionController.js`)
- **Search:** Books searchable by title/author using `ILIKE` (case-insensitive)

---

## 🔒 Security

- Passwords hashed with **bcryptjs** (salt rounds: 10)
- All SQL queries use **parameterized queries** (`$1, $2`) to prevent SQL injection
- JWT tokens expire in 7 days (configurable via `JWT_EXPIRES_IN`)
- Role-based access control (admin vs user) on every protected route
