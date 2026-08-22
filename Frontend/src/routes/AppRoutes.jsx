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
import ForgotPasswordPage from '../pages/ForgotPassword/ForgotPasswordPage';
import ResetPasswordPage from '../pages/ResetPassword/ResetPasswordPage';
import SharedTripPage from '../pages/SharedTrip/SharedTripPage';
import ProtectedRoute from '../components/common/ProtectedRoute';
import AnalyticsPage from '../pages/Analytics/AnalyticsPage';
import CommunityPage from '../pages/Community/CommunityPage';
import AdminPage from '../pages/Admin/AdminPage';
import AdminLoginPage from '../pages/AdminLogin/AdminLoginPage';
import AdminProtectedRoute from '../components/common/AdminProtectedRoute';

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/shared/:id" element={<SharedTripPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            {/* Protected routes — require authentication */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/trips/:id" element={<ProtectedRoute><TripDetailPage /></ProtectedRoute>} />
            <Route path="/trips" element={<ProtectedRoute><TripsListPage /></ProtectedRoute>} />
            <Route path="/explore" element={<ProtectedRoute><ExplorePage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
            <Route path="/community" element={<ProtectedRoute><CommunityPage /></ProtectedRoute>} />
            <Route path="/admin" element={<AdminProtectedRoute><AdminPage /></AdminProtectedRoute>} />
            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    );
}

export default AppRoutes;
