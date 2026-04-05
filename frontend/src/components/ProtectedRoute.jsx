import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="spinner-wrapper">
        <div className="spinner-glow" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="main-content">
        <div className="empty-state" style={{ paddingTop: '120px' }}>
          <div className="icon">Access Denied</div>
          <h5>Forbidden</h5>
          <p>You don't have permission to view this page.</p>
        </div>
      </div>
    );
  }

  return children;
}
