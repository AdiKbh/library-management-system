import axios from "axios";

const BASE_URL = "http://localhost:5000/api";

// Create axios instance
const API = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.clear();
      window.location.href = "/login/user";
    }
    return Promise.reject(err);
  }
);

// ─── AUTH ─────────────────────────────────────────────────────
export const userLogin = (data) => API.post("/auth/user-login", data);
export const adminLogin = (data) => API.post("/auth/admin-login", data);
export const registerUser = (data) => API.post("/users", data);
export const getUsers = () => API.get("/users");

// ─── DASHBOARD ────────────────────────────────────────────────
export const getAdminDashboard = () => API.get("/dashboard/admin");
export const getUserDashboard = (userId) =>
  API.get(`/dashboard/user/${userId}`);

// ─── BOOKS ────────────────────────────────────────────────────
export const getBooks = () => API.get("/books");
export const addBook = (data) => API.post("/books", data);
export const updateBook = (id, data) => API.put(`/books/${id}`, data);
export const deleteBook = (id) => API.delete(`/books/${id}`);

// ─── SHELVES ──────────────────────────────────────────────────
export const getShelves = () => API.get("/shelves");
export const addShelf = (data) => API.post("/shelves", data);

// ─── RESERVATIONS ─────────────────────────────────────────────
export const createReservation = (data) => API.post("/reservations", data);
export const getUserReservations = (userId) =>
  API.get(`/reservations/user/${userId}`);

// ─── TRANSACTIONS ─────────────────────────────────────────────
export const issueBook = (data) => API.post("/transactions/issue", data);
export const returnBook = (id) => API.put(`/transactions/return/${id}`);

// ─── FINES ────────────────────────────────────────────────────
export const getUserFines = (userId) => API.get(`/fines/user/${userId}`);
export const payFine = (id) => API.put(`/fines/pay/${id}`);
export const getReviewsByBook = (bookId) => API.get(`/reviews/book/${bookId}`);
export const createReview = (payload) => API.post("/reviews", payload);
export const deleteReview = (reviewId) => API.delete(`/reviews/${reviewId}`);
export default API;
