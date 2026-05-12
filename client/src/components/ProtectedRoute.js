import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from './ui/LoadingSpinner';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) return <PageLoader />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) {
    // Redirect to the correct dashboard for the user's role
    const fallback = user?.role === 'admin' ? '/admin' : user?.role === 'pharmacy_owner' ? '/pharmacy/dashboard' : '/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return children;
}
