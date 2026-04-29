import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';

interface ProtectedRouteProps {
  allowedRoles?: ('admin' | 'enseignant' | 'etudiant')[];
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    // Redirect to their respective dashboard if they try to access a wrong one
    return <Navigate to={`/dashboard/${role}`} replace />;
  }

  return <Outlet />;
}
