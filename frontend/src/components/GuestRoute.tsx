import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function GuestRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <p className="text-slate-400">Loading...</p>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/news-feed" replace />;
  }

  return <>{children}</>;
}

export default GuestRoute;
