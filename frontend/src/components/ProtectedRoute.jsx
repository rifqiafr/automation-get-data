import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
  // Mengecek apakah ada token di localStorage
  const token = localStorage.getItem('access_token');

  // Jika tidak ada token, paksa pindah ke halaman login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Jika ada token, izinkan masuk ke komponen (halaman) yang dituju
  return children;
}