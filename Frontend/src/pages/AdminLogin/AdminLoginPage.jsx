import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle';

function AdminLoginPage() {
    usePageTitle('Admin Login');
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    function handleSubmit(event) {
        event.preventDefault();
        if (email.trim().toLowerCase() !== 'admin@globetrotter.demo' || password !== 'admin123') {
            setError('Use the demo admin credentials shown below.');
            return;
        }
        localStorage.setItem('gt_admin_auth', 'true');
        navigate('/admin');
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 px-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-card-hover p-8">
                <p className="text-xs font-semibold uppercase tracking-widest text-primary-600">GlobeTrotter operations</p>
                <h1 className="text-2xl font-bold text-gray-900 mt-2">Admin sign in</h1>
                <p className="text-sm text-gray-500 mt-1">Manage the demo platform and inspect its data.</p>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-6">
                    <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Admin email" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm" />
                    <input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm" />
                    {error && <p className="text-sm text-red-600">{error}</p>}
                    <button className="w-full py-2.5 rounded-xl bg-primary-600 text-white font-semibold text-sm">Sign in to Admin</button>
                </form>
                <div className="mt-5 rounded-xl bg-blue-50 border border-blue-100 p-3 text-xs text-blue-800"><strong>Demo access:</strong> admin@globetrotter.demo · admin123</div>
                <Link to="/login" className="block text-center mt-5 text-sm text-gray-500 hover:text-primary-600">Back to user login</Link>
            </div>
        </div>
    );
}

export default AdminLoginPage;
