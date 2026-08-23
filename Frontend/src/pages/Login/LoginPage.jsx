import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { isRequired, isMinLength } from '../../utils/validators';
import { localAvatarLookup } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PersonPlaceholderIcon from '../../components/common/PersonPlaceholderIcon';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useToast } from '../../components/common/Toast';

function LoginPage() {
    usePageTitle('Login');
    const navigate = useNavigate();
    const location = useLocation();
    const { showToast } = useToast();
    const { login } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({});
    const [apiError, setApiError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [touched, setTouched] = useState({});
    const [loginPhotoUrl, setLoginPhotoUrl] = useState(null);

    // Flash message from redirect (e.g. "First login to your account")
    useEffect(() => {
        if (location.state?.message) {
            showToast(location.state.message);
            window.history.replaceState({}, document.title);
        }
    }, [location.state, showToast]);

    useEffect(() => {
        if (!username.trim()) { setLoginPhotoUrl(null); return; }
        const id = setTimeout(() => {
            setLoginPhotoUrl(localAvatarLookup(username));
        }, 400);
        return () => clearTimeout(id);
    }, [username]);

    function validate(u = username, p = password) {
        const e = {};
        if (!isRequired(u)) e.username = 'Email or Username is required.';
        if (!isRequired(p)) {
            e.password = 'Password is required.';
        } else if (!isMinLength(p, 6)) {
            e.password = 'Password must be at least 6 characters.';
        }
        return e;
    }

    const handleBlur = (field) => () => {
        setTouched((prev) => ({ ...prev, [field]: true }));
        setErrors(validate());
    };

    async function handleLogin(e) {
        e.preventDefault();
        setTouched({ username: true, password: true });
        const errs = validate();
        if (Object.keys(errs).length > 0) { setErrors(errs); return; }
        setApiError('');
        setIsLoading(true);
        try {
            await login({ email: username, password });
            navigate('/dashboard');
        } catch (err) {
            setApiError(err.message || 'Invalid email or password.');
        } finally {
            setIsLoading(false);
        }
    }

    const inputClass = (field) =>
        `w-full px-4 py-2.5 border rounded-xl text-sm text-gray-900 placeholder-gray-400
         focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition
         ${touched[field] && errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-white'}`;

    return (
        <div className="min-h-screen flex items-center justify-center
                        bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60 px-4">
            <div className="w-full max-w-sm bg-white rounded-2xl shadow-card-hover p-8">

                {/* Logo */}
                <div className="text-center mb-6">
                    <span className="text-3xl">🌍</span>
                    <h1 className="text-2xl font-bold text-gray-900 mt-2">GlobeTrotter</h1>
                    <p className="text-sm text-gray-500 mt-1">Welcome back! Sign in to continue.</p>
                </div>

                {/* Photo circle */}
                <div className="flex justify-center mb-6">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-100 to-primary-50
                                    flex items-center justify-center overflow-hidden border-2 border-primary-100">
                        {loginPhotoUrl ? (
                            <img
                                src={loginPhotoUrl}
                                alt="Profile"
                                className="w-full h-full object-cover"
                                onError={() => setLoginPhotoUrl(null)}
                            />
                        ) : (
                            <PersonPlaceholderIcon />
                        )}
                    </div>
                </div>

                <form onSubmit={handleLogin} noValidate className="flex flex-col gap-4">
                    <div>
                        <input
                            type="text"
                            placeholder="Email address"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            onBlur={handleBlur('username')}
                            autoComplete="username"
                            className={inputClass('username')}
                        />
                        {touched.username && errors.username && (
                            <p className="text-xs text-red-500 mt-1">{errors.username}</p>
                        )}
                    </div>

                    <div>
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onBlur={handleBlur('password')}
                            autoComplete="current-password"
                            className={inputClass('password')}
                        />
                        {touched.password && errors.password && (
                            <p className="text-xs text-red-500 mt-1">{errors.password}</p>
                        )}
                    </div>

                    <div className="flex justify-end -mt-2 mb-1">
                        <Link
                            to="/forgot-password"
                            className="text-sm text-primary-600 hover:text-primary-700 hover:underline transition-colors"
                        >
                            Forgot Password?
                        </Link>
                    </div>

                    {apiError && <p className="text-sm text-red-500 text-center">{apiError}</p>}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full py-2.5 rounded-xl font-semibold text-sm text-white
                                    transition-all duration-200 mt-1
                                    ${isLoading
                                ? 'bg-primary-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 shadow-card hover:shadow-floating hover:-translate-y-0.5'
                            }`}
                    >
                        {isLoading ? 'Logging in…' : 'Login'}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-500 mt-5">
                    Don&apos;t have an account?{' '}
                    <Link to="/signup" className="text-primary-600 font-semibold hover:underline">
                        Sign Up
                    </Link>
                </p>
                <Link
                    to="/admin/login"
                    className="block text-center text-xs font-semibold text-gray-500 hover:text-primary-600 mt-4"
                >
                    Admin portal
                </Link>
            </div>
        </div>
    );
}

export default LoginPage;
