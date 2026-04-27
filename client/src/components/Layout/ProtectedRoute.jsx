import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  // Authentication check
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Role-Based Access Control (RBAC) check on frontend
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Prevent Elevation of Privilege
    return <Navigate to={`/${user.role}-dashboard`} replace />;
  }

  return children;
};
