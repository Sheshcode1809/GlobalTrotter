// src/routes/AppRoutes.jsx
import { Routes, Route } from 'react-router-dom';
import LoginPage from '../pages/Login/LoginPage';
import SignupPage from '../pages/Signup/SignupPage';
import NotFoundPage from '../pages/NotFound/NotFoundPage';
import DashboardPage from '../pages/Dashboard/DashboardPage';

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            {/* Placeholder — trip detail view comes in Phase 3 */}
            <Route
                path="/trips/:id"
                element={
                    <div className="p-8 text-center text-gray-500 text-lg">
                        🗺️ Trip Detail — coming in Phase 3
                    </div>
                }
            />
            {/* Profile route — stub, Phase 3 */}
            <Route
                path="/profile"
                element={
                    <div className="p-8 text-center text-gray-500 text-lg">
                        👤 Profile / Settings — coming in Phase 3
                    </div>
                }
            />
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
