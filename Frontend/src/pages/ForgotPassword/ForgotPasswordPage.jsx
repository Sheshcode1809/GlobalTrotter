// src/pages/ForgotPassword/ForgotPasswordPage.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isRequired, isValidEmail } from '../../utils/validators';
import { requestPasswordReset } from '../../services/api';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useToast } from '../../components/common/Toast';

function ForgotPasswordPage() {
    usePageTitle('Forgot Password');
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [touched, setTouched] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [state, setState] = useState('form'); // 'form' | 'sent'
    const [resetToken, setResetToken] = useState('');

    function validate(value = email) {
        if (!isRequired(value)) return 'Email is required.';
        if (!isValidEmail(value)) return 'Enter a valid email address.';
        return '';
    }

    function handleBlur() {
        setTouched(true);
        setError(validate());
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setTouched(true);
        const err = validate();
        if (err) { setError(err); return; }
        setIsSubmitting(true);
        try {
            const { token } = await requestPasswordReset(email);
            setResetToken(token);
            setState('sent');
            showToast('📧 Reset link sent! Check your email.');
        } catch {
            setError('Something went wrong. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    }

    function handleResend() {
        setState('form');
        setEmail('');
        setError('');
        setTouched(false);
        setResetToken('');
    }

    const resetLink = `/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`;

    const inputClass = `w-full px-4 py-2.5 border rounded-xl text-sm text-gray-900 placeholder-gray-400
        focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition
        ${touched && error ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-white'}`;

    return (
        <div className="min-h-screen flex items-center justify-center
                        bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60 px-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-card-hover p-8">

                {state === 'form' ? (
                    <>
                        <div className="text-center mb-6">
                            <span className="text-4xl">🔑</span>
                            <h1 className="text-2xl font-bold text-gray-900 mt-3">Forgot your password?</h1>
                            <p className="text-sm text-gray-500 mt-1">
                                Enter your email and we&apos;ll send you a reset link.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                            <div>
                                <input
                                    type="email"
                                    placeholder="Email address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    onBlur={handleBlur}
                                    autoComplete="email"
                                    className={inputClass}
                                />
                                {touched && error && (
                                    <p className="text-xs text-red-500 mt-1">{error}</p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting || (touched && !!error)}
                                className={`w-full py-2.5 rounded-xl font-semibold text-sm text-white
                                            transition-all duration-200
                                            ${isSubmitting || (touched && !!error)
                                        ? 'bg-primary-400 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 shadow-card hover:shadow-floating hover:-translate-y-0.5'
                                    }`}
                            >
                                {isSubmitting ? 'Sending…' : 'Send Reset Link'}
                            </button>
                        </form>

                        <p className="text-center text-sm text-gray-500 mt-5">
                            Remember your password?{' '}
                            <Link to="/login" className="text-primary-600 font-semibold hover:underline">
                                Back to Login
                            </Link>
                        </p>
                    </>
                ) : (
                    <>
                        <div className="text-center mb-6">
                            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h2 className="text-xl font-bold text-gray-900 mb-2">Check your email</h2>
                            <p className="text-sm text-gray-600">
                                If an account exists for <span className="font-medium">{email}</span>, you&apos;ll receive reset instructions.
                            </p>
                        </div>

                        {/* Demo mode box */}
                        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6">
                            <div className="flex items-start gap-2 mb-2">
                                <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-amber-900 mb-1">Demo Mode</p>
                                    <p className="text-xs text-amber-800 mb-3">No email service yet. Use this link:</p>
                                    <button
                                        onClick={() => navigate(resetLink)}
                                        className="w-full text-left px-3 py-2 bg-white border border-amber-300 rounded-xl
                                                   text-sm text-amber-900 hover:bg-amber-100 transition-colors truncate"
                                    >
                                        {resetLink}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="text-center space-y-3">
                            <p className="text-sm text-gray-500">
                                Didn&apos;t receive the email?{' '}
                                <button onClick={handleResend} className="text-primary-600 font-semibold hover:underline">
                                    Resend
                                </button>
                            </p>
                            <Link to="/login" className="block text-sm text-gray-600 hover:text-primary-600 transition-colors">
                                ← Back to Login
                            </Link>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default ForgotPasswordPage;
