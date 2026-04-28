# 📚 LibraMS — Library Management System Frontend

A modern, visually polished React frontend for a Library Management System with separate Admin and User portals.

---

## 🎨 Design Aesthetic

- **Theme**: Deep navy dark mode with gold/amber accents
- **Fonts**: Playfair Display (headings) + DM Sans (body)
- **UI**: Glassmorphism cards, gradient stat cards, smooth animations
- **Responsive**: Fully mobile + desktop compatible

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- Your backend running on `http://localhost:5000`

### Install & Run

```bash
npm install
npm run dev
```

App runs at: **http://localhost:5173**

---

## 🗂️ Project Structure

```
src/
├── main.jsx              # Entry point
├── App.jsx               # Router + auth guard setup
├── index.css             # Global styles (custom components, animations)
├── context/
│   └── AuthContext.jsx   # Auth state (login/logout/role)
├── services/
│   └── api.js            # Axios instance + all API calls
├── components/
│   ├── Sidebar.jsx       # Collapsible sidebar with role-based nav
│   ├── Navbar.jsx        # Top bar (search, notifications, user)
│   ├── StatsCard.jsx     # Animated stat cards
│   ├── BookModal.jsx     # Add/Edit book modal
│   └── ProtectedRoute.jsx # Auth + role guard
└── pages/
    ├── UserLogin.jsx      # Member login (split layout)
    ├── AdminLogin.jsx     # Admin login (centered card)
    ├── Register.jsx       # User registration
    ├── AdminDashboard.jsx # Admin stats + recent transactions
    ├── UserDashboard.jsx  # User stats + activity
    ├── Books.jsx          # Books table (CRUD for admin, reserve for user)
    ├── Reservations.jsx   # User reservations
    ├── Fines.jsx          # User fines + pay
    ├── Transactions.jsx   # Admin: issue/return books
    └── Shelves.jsx        # Admin: shelf management
```

---

## 🔗 Routes

| Route | Access | Description |
|-------|--------|-------------|
| `/login/user` | Public | User login |
| `/login/admin` | Public | Admin login |
| `/register` | Public | Register new user |
| `/dashboard/admin` | Admin | Admin dashboard |
| `/dashboard/user` | User | User dashboard |
| `/books` | Both | Book catalog |
| `/shelves` | Admin | Shelf management |
| `/transactions` | Admin | Issue/return books |
| `/reservations` | User | My reservations |
| `/fines` | User | My fines & payments |

---

## 🔐 Auth Flow

1. Login via `/login/user` or `/login/admin`
2. Token + user data stored in `localStorage`
3. Axios interceptor auto-attaches Bearer token
4. ProtectedRoute enforces role-based access
5. 401 response → auto logout + redirect

---

## 🛠️ Tech Stack

| Tool | Purpose |
|------|---------|
| React 18 | UI framework |
| Tailwind CSS 3 | Styling |
| Axios | HTTP client |
| React Router 6 | Client-side routing |
| Lucide React | Icons |
| Vite | Build tool |

---

## 📝 Default API Base

```
http://localhost:5000/api
```

To change: edit `src/services/api.js` → `BASE_URL`

---

## 🧪 Test Credentials (as per API spec)

**Admin:** `admin@gmail.com` / `123456`  
**User:** `user@gmail.com` / `123456`
