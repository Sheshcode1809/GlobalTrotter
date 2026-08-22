// src/components/common/ProtectedRoute.jsx
// Route guard — redirects to /login if user is not authenticated
// Used to protect Dashboard, My Trips, Explore, Profile, and Trip Detail pages

import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loader from './Loader';

function ProtectedRoute({ children }) {
    const { isAuthenticated, isLoading } = useAuth();

    // Show nothing while auth state is loading from localStorage
    // (avoids flash-redirect before we know if user is logged in)
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader label="Loading..." />
            </div>
        );
    }

    // Not authenticated → redirect to login
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Authenticated → render the protected page
    return children;
}

export default ProtectedRoute;
