import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Chưa đăng nhập => /login; sai vai trò => /403
export default function ProtectedRoute({ roles }) {
  const { user } = useAuth();
  if (user === undefined) return <p className="p-8">Đang tải…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/403" replace />;
  return <Outlet />;
}
