// src/routes/AppRoutes.jsx
import { Routes, Route } from 'react-router-dom';
import LoginPage from '../pages/Login/LoginPage';
import SignupPage from '../pages/Signup/SignupPage';
import NotFoundPage from '../pages/NotFound/NotFoundPage';
import DashboardPage from '../pages/Dashboard/DashboardPage';
import TripDetailPage from '../pages/TripDetail/TripDetailPage';
import TripsListPage from '../pages/Trips/TripsListPage';
import ExplorePage from '../pages/Explore/ExplorePage';
import ProfilePage from '../pages/Profile/ProfilePage';
import ProtectedRoute from '../components/common/ProtectedRoute';

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            {/* Protected routes — require authentication */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/trips/:id" element={<ProtectedRoute><TripDetailPage /></ProtectedRoute>} />
            <Route path="/trips" element={<ProtectedRoute><TripsListPage /></ProtectedRoute>} />
            <Route path="/explore" element={<ProtectedRoute><ExplorePage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            {/* Forgot password — stub, Phase 3 */}
            <Route
                path="/forgot-password"
                element={
                    <div className="p-8 text-center text-gray-500 text-lg">
                        🔑 Forgot Password — coming soon
                    </div>
                }
            />
            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    );
}

export default AppRoutes;
