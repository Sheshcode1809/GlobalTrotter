import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle';
import { api } from '../../services/api';

function AdminLoginPage() {
    usePageTitle('Admin Login');
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            await api.adminLogin({ username: email, password });
            localStorage.setItem('gt_admin_auth', 'true');
            navigate('/admin');
        } catch (err) {
            setError(err.message || 'Invalid admin credentials.');
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 px-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-card-hover p-8">
                <p className="text-xs font-semibold uppercase tracking-widest text-primary-600">GlobeTrotter operations</p>
                <h1 className="text-2xl font-bold text-gray-900 mt-2">Admin sign in</h1>
                <p className="text-sm text-gray-500 mt-1">Manage the platform and inspect user data.</p>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-6">
                    <input
                        required
                        type="text"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="Admin username or email"
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm"
                    />
                    <input
                        required
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="Password"
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm"
                    />
                    {error && <p className="text-sm text-red-600">{error}</p>}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-2.5 rounded-xl bg-primary-600 text-white font-semibold text-sm disabled:opacity-50"
                    >
                        {isLoading ? 'Signing in…' : 'Sign in to Admin'}
                    </button>
                </form>
                <div className="mt-5 rounded-xl bg-blue-50 border border-blue-100 p-3 text-xs text-blue-800">
                    <strong>Admin access:</strong> admin@globetrotter.com · admin123
                </div>
                <Link to="/login" className="block text-center mt-5 text-sm text-gray-500 hover:text-primary-600">
                    Back to user login
                </Link>
            </div>
        </div>
    );
}

export default AdminLoginPage;
