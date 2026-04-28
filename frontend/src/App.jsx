import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import UserLogin from './pages/UserLogin';
import AdminLogin from './pages/AdminLogin';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import Books from './pages/Books';
import Reservations from './pages/Reservations';
import Fines from './pages/Fines';
import Transactions from './pages/Transactions';
import Shelves from './pages/Shelves';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Navigate to="/login/user" replace />} />
          <Route path="/login/user" element={<UserLogin />} />
          <Route path="/login/admin" element={<AdminLogin />} />
          <Route path="/register" element={<Register />} />

          {/* Admin routes */}
          <Route path="/dashboard/admin" element={
            <ProtectedRoute allowedRole="admin"><AdminDashboard /></ProtectedRoute>
          } />
          <Route path="/shelves" element={
            <ProtectedRoute allowedRole="admin"><Shelves /></ProtectedRoute>
          } />
          <Route path="/transactions" element={
            <ProtectedRoute allowedRole="admin"><Transactions /></ProtectedRoute>
          } />

          {/* User routes */}
          <Route path="/dashboard/user" element={
            <ProtectedRoute allowedRole="user"><UserDashboard /></ProtectedRoute>
          } />
          <Route path="/reservations" element={
            <ProtectedRoute allowedRole="user"><Reservations /></ProtectedRoute>
          } />
          <Route path="/fines" element={
            <ProtectedRoute allowedRole="user"><Fines /></ProtectedRoute>
          } />

          {/* Shared routes */}
          <Route path="/books" element={
            <ProtectedRoute><Books /></ProtectedRoute>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login/user" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
