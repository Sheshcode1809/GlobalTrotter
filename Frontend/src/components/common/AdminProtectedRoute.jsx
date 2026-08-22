import { Navigate } from 'react-router-dom';

function AdminProtectedRoute({ children }) {
    const isAdmin = localStorage.getItem('gt_admin_auth') === 'true';
    return isAdmin ? children : <Navigate to="/admin/login" replace />;
}

export default AdminProtectedRoute;
