// src/pages/ResetPassword/ResetPasswordPage.jsx
// Password reset completion page — user enters new password using token from URL

import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { isRequired, isValidPassword, passwordsMatch } from '../../utils/validators';
import { isResetTokenValid, resetPassword } from '../../services/api';
import { usePageTitle } from '../../hooks/usePageTitle';

function ResetPasswordPage() {
    usePageTitle('Reset Password');
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const email = searchParams.get('email');
    const token = searchParams.get('token');

    const [state, setState] = useState('validating'); // 'validating' | 'invalid' | 'form' | 'success'
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Validate token on mount
    useEffect(() => {
        if (!email || !token) {
            setState('invalid');
            return;
        }

        const valid = isResetTokenValid(email, token);
        setState(valid ? 'form' : 'invalid');
    }, [email, token]);

    // Auto-redirect after success
    useEffect(() => {
        if (state === 'success') {
            const timeoutId = setTimeout(() => {
                navigate('/login');
            }, 3000);
            return () => clearTimeout(timeoutId);
        }
    }, [state, navigate]);

    function validate(newPwd = newPassword, confirmPwd = confirmPassword) {
        const e = {};
        if (!isRequired(newPwd)) {
            e.newPassword = 'New password is required.';
        } else if (!isValidPassword(newPwd)) {
            e.newPassword = 'Password must be at least 6 characters.';
        }
        if (!isRequired(confirmPwd)) {
            e.confirmPassword = 'Please confirm your password.';
        } else if (isRequired(newPwd) && !passwordsMatch(newPwd, confirmPwd)) {
            e.confirmPassword = 'Passwords do not match.';
        }
        return e;
    }

    const handleBlur = (field) => () => {
        setTouched((prev) => ({ ...prev, [field]: true }));
        setErrors(validate());
    };

    async function handleSubmit(e) {
        e.preventDefault();
        const allTouched = { newPassword: true, confirmPassword: true };
        setTouched(allTouched);
        const errs = validate();
        if (Object.keys(errs).length > 0) {
            setErrors(errs);
            return;
        }

        setIsSubmitting(true);
        try {
            await resetPassword({ email, token, newPassword });
            setState('success');
        } catch (err) {
            // Token became invalid during the form fill (expired or already used)
            setState('invalid');
        } finally {
            setIsSubmitting(false);
        }
    }

    const inputClass = (field) =>
        `w-full px-4 py-2.5 border rounded-lg text-sm text-gray-900 placeholder-gray-400
        focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition
        ${touched[field] && errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white'}`;

    // Validating state
    if (state === 'validating') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-200 border-t-primary-600 mb-4" />
                    <p className="text-sm text-gray-500">Validating reset link…</p>
                </div>
            </div>
        );
    }

    // Invalid token state
    if (state === 'invalid') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
                <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 text-center">
                    <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Invalid Reset Link</h2>
                    <p className="text-sm text-gray-600 mb-6">
                        This reset link is invalid or has expired. Please request a new one.
                    </p>
                    <Link
                        to="/forgot-password"
                        className="inline-block w-full py-2.5 rounded-lg font-semibold text-sm text-white 
                                   bg-primary-600 hover:bg-primary-700 transition-colors"
                    >
                        Request New Reset Link
                    </Link>
                </div>
            </div>
        );
    }

    // Success state
    if (state === 'success') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
                <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 text-center">
                    <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Password Reset Complete</h2>
                    <p className="text-sm text-gray-600 mb-6">
                        Your password has been reset successfully. Redirecting to login…
                    </p>
                    <Link
                        to="/login"
                        className="inline-block w-full py-2.5 rounded-lg font-semibold text-sm text-white 
                                   bg-primary-600 hover:bg-primary-700 transition-colors"
                    >
                        Continue to Login
                    </Link>
                </div>
            </div>
        );
    }

    // Form state
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    Reset Your Password
                </h1>
                <p className="text-sm text-gray-600 mb-6">
                    Enter your new password below.
                </p>

                <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                    {/* New Password */}
                    <div>
                        <input
                            type="password"
                            placeholder="New Password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            onBlur={handleBlur('newPassword')}
                            autoComplete="new-password"
                            className={inputClass('newPassword')}
                        />
                        {touched.newPassword && errors.newPassword && (
                            <p className="text-xs text-red-500 mt-1">{errors.newPassword}</p>
                        )}
                    </div>

                    {/* Confirm New Password */}
                    <div>
                        <input
                            type="password"
                            placeholder="Confirm New Password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            onBlur={handleBlur('confirmPassword')}
                            autoComplete="new-password"
                            className={inputClass('confirmPassword')}
                        />
                        {touched.confirmPassword && errors.confirmPassword && (
                            <p className="text-xs text-red-500 mt-1">{errors.confirmPassword}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-colors duration-150 mt-2
                            ${isSubmitting
                                ? 'bg-primary-400 cursor-not-allowed'
                                : 'bg-primary-600 hover:bg-primary-700'
                            }`}
                    >
                        {isSubmitting ? 'Resetting…' : 'Reset Password'}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-500 mt-5">
                    Remember your password?{' '}
                    <Link to="/login" className="text-primary-600 font-semibold hover:underline">
                        Back to Login
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default ResetPasswordPage;
