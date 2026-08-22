// src/pages/Signup/SignupPage.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isRequired, isValidEmail, isValidPhone, isMinLength, passwordsMatch } from '../../utils/validators';
import { useAuth } from '../../context/AuthContext';

const emptyForm = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    city: '',
    country: '',
    password: '',
    confirmPassword: '',
    additionalInfo: '',
};

function SignupPage() {
    const navigate = useNavigate();
    const { signup } = useAuth();
    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [apiError, setApiError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const set = (field) => (e) => setFormData((prev) => ({ ...prev, [field]: e.target.value }));

    function validate(data = formData) {
        const e = {};
        if (!isRequired(data.firstName)) e.firstName = 'First name is required.';
        if (!isRequired(data.lastName)) e.lastName = 'Last name is required.';
        if (!isRequired(data.email)) {
            e.email = 'Email is required.';
        } else if (!isValidEmail(data.email)) {
            e.email = 'Enter a valid email address.';
        }
        if (!isRequired(data.phone)) {
            e.phone = 'Phone number is required.';
        } else if (!isValidPhone(data.phone)) {
            e.phone = 'Enter a valid phone number (at least 7 digits).';
        }
        if (!isRequired(data.city)) e.city = 'City is required.';
        if (!isRequired(data.country)) e.country = 'Country is required.';
        if (!isRequired(data.password)) {
            e.password = 'Password is required.';
        } else if (!isMinLength(data.password, 8)) {
            e.password = 'Password must be at least 8 characters.';
        }
        if (!isRequired(data.confirmPassword)) {
            e.confirmPassword = 'Please confirm your password.';
        } else if (isRequired(data.password) && !passwordsMatch(data.password, data.confirmPassword)) {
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
        const allTouched = Object.fromEntries(Object.keys(emptyForm).map((k) => [k, true]));
        setTouched(allTouched);
        const errs = validate();
        if (Object.keys(errs).length > 0) {
            setErrors(errs);
            return;
        }
        setApiError('');
        setIsLoading(true);
        try {
            await signup(formData);
            navigate('/dashboard');
        } catch (err) {
            setApiError(err.message || 'Failed to create account. Please try again.');
        } finally {
            setIsLoading(false);
        }
    }

    const inputClass = (field) =>
        `w-full px-3 py-2.5 border rounded-lg text-sm text-gray-900 placeholder-gray-400
     focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition
     ${touched[field] && errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white'}`;

    const ErrorMsg = ({ field }) =>
        touched[field] && errors[field] ? <p className="text-xs text-red-500 mt-1">{errors[field]}</p> : null;

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
            <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-8">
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

                <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                    {/* Row 1: First Name | Last Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <input
                                type="text"
                                placeholder="First Name"
                                value={formData.firstName}
                                onChange={set('firstName')}
                                onBlur={handleBlur('firstName')}
                                className={inputClass('firstName')}
                            />
                            <ErrorMsg field="firstName" />
                        </div>
                        <div>
                            <input
                                type="text"
                                placeholder="Last Name"
                                value={formData.lastName}
                                onChange={set('lastName')}
                                onBlur={handleBlur('lastName')}
                                className={inputClass('lastName')}
                            />
                            <ErrorMsg field="lastName" />
                        </div>
                    </div>

                    {/* Row 2: Email | Phone */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <input
                                type="email"
                                placeholder="Email Address"
                                value={formData.email}
                                onChange={set('email')}
                                onBlur={handleBlur('email')}
                                className={inputClass('email')}
                            />
                            <ErrorMsg field="email" />
                        </div>
                        <div>
                            <input
                                type="tel"
                                placeholder="Phone Number"
                                value={formData.phone}
                                onChange={set('phone')}
                                onBlur={handleBlur('phone')}
                                className={inputClass('phone')}
                            />
                            <ErrorMsg field="phone" />
                        </div>
                    </div>

                    {/* Row 3: City | Country */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <input
                                type="text"
                                placeholder="City"
                                value={formData.city}
                                onChange={set('city')}
                                onBlur={handleBlur('city')}
                                className={inputClass('city')}
                            />
                            <ErrorMsg field="city" />
                        </div>
                        <div>
                            <input
                                type="text"
                                placeholder="Country"
                                value={formData.country}
                                onChange={set('country')}
                                onBlur={handleBlur('country')}
                                className={inputClass('country')}
                            />
                            <ErrorMsg field="country" />
                        </div>
                    </div>

                    {/* Row 4: Password | Confirm Password */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <input
                                type="password"
                                placeholder="Password (min 8 chars)"
                                value={formData.password}
                                onChange={set('password')}
                                onBlur={handleBlur('password')}
                                autoComplete="new-password"
                                className={inputClass('password')}
                            />
                            <ErrorMsg field="password" />
                        </div>
                        <div>
                            <input
                                type="password"
                                placeholder="Confirm Password"
                                value={formData.confirmPassword}
                                onChange={set('confirmPassword')}
                                onBlur={handleBlur('confirmPassword')}
                                autoComplete="new-password"
                                className={inputClass('confirmPassword')}
                            />
                            <ErrorMsg field="confirmPassword" />
                        </div>
                    </div>

                    {/* Additional Information */}
                    <div>
                        <textarea
                            placeholder="Additional Information...."
                            value={formData.additionalInfo}
                            onChange={set('additionalInfo')}
                            rows={4}
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900
                placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500
                focus:border-transparent transition resize-none"
                        />
                    </div>

                    {apiError && <p className="text-sm text-red-500 text-center">{apiError}</p>}

                    {/* Register Users button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-colors duration-150
              ${isLoading ? 'bg-primary-400 cursor-not-allowed' : 'bg-primary-600 hover:bg-primary-700'}`}
                    >
                        {isLoading ? 'Registering…' : 'Register Users'}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-500 mt-5">
                    Already have an account?{' '}
                    <Link to="/login" className="text-primary-600 font-semibold hover:underline">
                        Log In
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default SignupPage;
