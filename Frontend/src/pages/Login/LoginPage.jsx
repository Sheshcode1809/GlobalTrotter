// src/pages/Login/LoginPage.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isRequired } from '../../utils/validators';
import { useAuth } from '../../context/AuthContext';

function LoginPage() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({});
    const [apiError, setApiError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [touched, setTouched] = useState({});

    function validate(u = username, p = password) {
        const e = {};
        if (!isRequired(u)) e.username = 'Email or Username is required.';
        if (!isRequired(p)) e.password = 'Password is required.';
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
                    <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center">
                        <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                            />
                        </svg>
                    </div>
                </div>

                <form onSubmit={handleLogin} noValidate className="flex flex-col gap-4">
                    {/* Email / Username */}
                    <div>
                        <input
                            type="email"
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
