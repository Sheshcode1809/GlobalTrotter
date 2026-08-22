// src/pages/Login/LoginPage.jsx
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isRequired, isMinLength } from '../../utils/validators';
import { localAvatarLookup } from '../../services/api';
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

    // Dynamic photo lookup based on username/email
    const [loginPhotoUrl, setLoginPhotoUrl] = useState(null);

    useEffect(() => {
        if (!username.trim()) {
            setLoginPhotoUrl(null);
            return;
        }

        const timeoutId = setTimeout(() => {
            const stored = localAvatarLookup(username);
            setLoginPhotoUrl(stored);
        }, 400);

        return () => clearTimeout(timeoutId);
    }, [username]);

    function validate(u = username, p = password) {
        const e = {};
        if (!isRequired(u)) e.username = 'Email address is required.';
        if (!isRequired(p)) {
            e.password = 'Password is required.';
        } else if (!isMinLength(p, 8)) {
            e.password = 'Password must be at least 8 characters.';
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
        if (Object.keys(errs).length > 0) {
            setErrors(errs);
            return;
        }
        setApiError('');
        setIsLoading(true);
        try {
            await login({ email: username, password });
            navigate('/dashboard');
        } catch (err) {
            setApiError(err.message || 'Failed to log in. Please check your credentials.');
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
                {/* Photo circle */}
                <div className="flex justify-center mb-6">
                    <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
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
                    {/* Email */}
                    <div>
                        <input
                            type="email"
                            placeholder="Email address *"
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
                            placeholder="Password *"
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

                    {/* Forgot Password link */}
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
