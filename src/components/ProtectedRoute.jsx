import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

const ProtectedRoute = () => {
  const { currentUser } = useAuth();

  if (!currentUser) {
    // User is not authenticated, redirect to login page
    return <Navigate to="/login" />;
  }

  return <Outlet />; // User is authenticated, render the child route
};

export default ProtectedRoute;