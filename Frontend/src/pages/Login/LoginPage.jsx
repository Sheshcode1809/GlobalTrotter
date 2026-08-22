// src/pages/Login/LoginPage.jsx
// Matches wireframe Screen 1: photo circle → Username → Password → Login button
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isRequired, isMinLength } from '../../utils/validators';
import { api, localAvatarLookup } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PersonPlaceholderIcon from '../../components/common/PersonPlaceholderIcon';

function LoginPage() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({});
    const [apiError, setApiError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [touched, setTouched] = useState({});

    // Dynamic photo lookup based on username
    const [loginPhotoUrl, setLoginPhotoUrl] = useState(null);

    // Debounced avatar lookup as user types username
    useEffect(() => {
        if (!username.trim()) {
            setLoginPhotoUrl(null);
            return;
        }

        const timeoutId = setTimeout(() => {
            const stored = localAvatarLookup(username);
            setLoginPhotoUrl(stored);
        }, 400); // debounce so it's not checking on every keystroke

        return () => clearTimeout(timeoutId);
    }, [username]);

    function validate(u = username, p = password) {
        const e = {};
        if (!isRequired(u)) e.username = 'Username is required.';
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

    const isFormValid = Object.keys(validate()).length === 0;

    async function handleLogin(e) {
        e.preventDefault();
        setTouched({ username: true, password: true });
        const errs = validate();
        if (Object.keys(errs).length > 0) { setErrors(errs); return; }
        setApiError('');
        setIsLoading(true);
        try {
            const userData = await api.login({ username, password });
            login(userData);
            navigate('/dashboard');
        } catch {
            // Backend not live yet — fall back to mock login so the app remains demoable
            // TODO: remove this fallback once backend auth is live
            console.log('Login (mock):', username, password);
            login({ username, email: username, name: username });
            navigate('/dashboard');
        } finally {
            setIsLoading(false);
        }
    }

    const inputClass = (field) =>
        `w-full px-4 py-2.5 border rounded-lg text-sm text-gray-900 placeholder-gray-400
     focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition
     ${touched[field] && errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white'}`;

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-8">

                {/* Photo circle — shows user's photo if found, placeholder otherwise */}
                <div className="flex justify-center mb-6">
                    <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                        {loginPhotoUrl ? (
                            <img
                                src={loginPhotoUrl}
                                alt="Profile"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    // Fallback to placeholder if image fails to load
                                    e.target.style.display = 'none';
                                    setLoginPhotoUrl(null);
                                }}
                            />
                        ) : (
                            <PersonPlaceholderIcon />
                        )}
                    </div>
                </div>

                <form onSubmit={handleLogin} noValidate className="flex flex-col gap-4">
                    {/* Username */}
                    <div>
                        <input
                            type="text"
                            placeholder="Username"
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

                    {/* Password */}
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

                    {/* Forgot Password link — right-aligned, between Password and Login Button */}
                    <div className="flex justify-end -mt-2 mb-1">
                        <Link
                            to="/forgot-password"
                            className="text-sm text-primary-600 hover:text-primary-700 hover:underline transition-colors"
                        >
                            Forgot Password?
                        </Link>
                    </div>

                    {apiError && <p className="text-sm text-red-500 text-center">{apiError}</p>}

                    {/* Login Button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-colors duration-150 mt-1
              ${isLoading ? 'bg-primary-400 cursor-not-allowed' : 'bg-primary-600 hover:bg-primary-700'}`}
                    >
                        {isLoading ? 'Logging in…' : 'Login'}
                    </button>
                </form>

                {/* Sign up link — necessary UX not explicitly in wireframe */}
                <p className="text-center text-sm text-gray-500 mt-5">
                    Don&apos;t have an account?{' '}
                    <Link to="/signup" className="text-primary-600 font-semibold hover:underline">
                        Sign Up
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default LoginPage;
