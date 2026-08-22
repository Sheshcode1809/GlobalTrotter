// src/pages/Signup/SignupPage.jsx
import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isRequired, isValidEmail, isValidPhone, isMinLength, passwordsMatch, isValidImageFile, isValidImageSize } from '../../utils/validators';
import { localAvatarStore } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PersonPlaceholderIcon from '../../components/common/PersonPlaceholderIcon';

const emptyForm = {
    firstName: '', lastName: '', email: '', phone: '',
    city: '', country: '', password: '', confirmPassword: '',
    additionalInfo: '',
};

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function SignupPage() {
    const navigate = useNavigate();
    const { signup } = useAuth();
    const fileInputRef = useRef(null);
    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [apiError, setApiError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreviewUrl, setPhotoPreviewUrl] = useState(null);
    const [photoError, setPhotoError] = useState('');

    useEffect(() => {
        return () => {
            if (photoPreviewUrl) {
                URL.revokeObjectURL(photoPreviewUrl);
            }
        };
    }, [photoPreviewUrl]);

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

    const set = (field) => (e) => {
        const val = e.target.value;
        const nextData = { ...formData, [field]: val };
        setFormData(nextData);
        if (touched[field]) {
            setErrors(validate(nextData));
        }
    };

    function handlePhotoSelect(e) {
        const file = e.target.files[0];
        if (!file) return;

        if (photoPreviewUrl) {
            URL.revokeObjectURL(photoPreviewUrl);
        }

        if (!isValidImageFile(file)) {
            setPhotoError('Please upload a PNG, JPG, or WEBP image.');
            setPhotoFile(null);
            setPhotoPreviewUrl(null);
            return;
        }

        if (!isValidImageSize(file)) {
            setPhotoError('Image must be under 5MB.');
            setPhotoFile(null);
            setPhotoPreviewUrl(null);
            return;
        }

        setPhotoError('');
        setPhotoFile(file);
        setPhotoPreviewUrl(URL.createObjectURL(file));
    }

    const handleBlur = (field) => () => {
        setTouched((prev) => ({ ...prev, [field]: true }));
        setErrors(validate(formData));
    };

    async function handleSubmit(e) {
        e.preventDefault();
        const allTouched = Object.fromEntries(Object.keys(emptyForm).map((k) => [k, true]));
        setTouched(allTouched);
        const errs = validate(formData);
        if (Object.keys(errs).length > 0) {
            setErrors(errs);
            return;
        }
        setApiError('');
        setIsLoading(true);

        try {
            if (photoFile) {
                const base64 = await fileToBase64(photoFile);
                localAvatarStore(formData.email, base64);
            }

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
        touched[field] && errors[field]
            ? <p className="text-xs text-red-500 mt-1">{errors[field]}</p>
            : null;

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
            <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-8">
                {/* Photo circle */}
                <div className="flex justify-center mb-6">
                    <div className="relative group">
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center 
                                       overflow-hidden cursor-pointer transition-all duration-150
                                       hover:ring-4 hover:ring-primary-100 focus:outline-none focus:ring-4 
                                       focus:ring-primary-200"
                            aria-label="Upload profile photo"
                        >
                            {photoPreviewUrl ? (
                                <img
                                    src={photoPreviewUrl}
                                    alt="Preview"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <PersonPlaceholderIcon className="w-10 h-10 text-gray-400" />
                            )}
                        </button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handlePhotoSelect}
                            accept="image/png, image/jpeg, image/webp"
                            className="hidden"
                        />
                    </div>
                </div>

                <h1 className="text-xl font-bold text-center text-gray-900 mb-1">Create an Account</h1>
                <p className="text-xs text-center text-gray-500 mb-6">Join GlobeTrotter to plan and manage your trips</p>

                {apiError && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-600 font-medium">
                        {apiError}
                    </div>
                )}

                {photoError && (
                    <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-xs text-yellow-700">
                        {photoError}
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                    {/* Name row */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">First Name *</label>
                            <input
                                type="text"
                                value={formData.firstName}
                                onChange={set('firstName')}
                                onBlur={handleBlur('firstName')}
                                placeholder="Jane"
                                className={inputClass('firstName')}
                            />
                            <ErrorMsg field="firstName" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Last Name *</label>
                            <input
                                type="text"
                                value={formData.lastName}
                                onChange={set('lastName')}
                                onBlur={handleBlur('lastName')}
                                placeholder="Doe"
                                className={inputClass('lastName')}
                            />
                            <ErrorMsg field="lastName" />
                        </div>
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Email *</label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={set('email')}
                            onBlur={handleBlur('email')}
                            placeholder="jane.doe@example.com"
                            className={inputClass('email')}
                        />
                        <ErrorMsg field="email" />
                    </div>

                    {/* Phone */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Phone Number *</label>
                        <input
                            type="tel"
                            value={formData.phone}
                            onChange={set('phone')}
                            onBlur={handleBlur('phone')}
                            placeholder="+1 555-0199"
                            className={inputClass('phone')}
                        />
                        <ErrorMsg field="phone" />
                    </div>

                    {/* City & Country row */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">City *</label>
                            <input
                                type="text"
                                value={formData.city}
                                onChange={set('city')}
                                onBlur={handleBlur('city')}
                                placeholder="San Francisco"
                                className={inputClass('city')}
                            />
                            <ErrorMsg field="city" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Country *</label>
                            <input
                                type="text"
                                value={formData.country}
                                onChange={set('country')}
                                onBlur={handleBlur('country')}
                                placeholder="United States"
                                className={inputClass('country')}
                            />
                            <ErrorMsg field="country" />
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Password *</label>
                        <input
                            type="password"
                            value={formData.password}
                            onChange={set('password')}
                            onBlur={handleBlur('password')}
                            placeholder="Min. 8 characters"
                            className={inputClass('password')}
                        />
                        <ErrorMsg field="password" />
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Confirm Password *</label>
                        <input
                            type="password"
                            value={formData.confirmPassword}
                            onChange={set('confirmPassword')}
                            onBlur={handleBlur('confirmPassword')}
                            placeholder="Re-enter password"
                            className={inputClass('confirmPassword')}
                        />
                        <ErrorMsg field="confirmPassword" />
                    </div>

                    {/* Additional Info */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Additional Info (Optional)</label>
                        <textarea
                            value={formData.additionalInfo}
                            onChange={set('additionalInfo')}
                            placeholder="Bio, travel preferences, dietary restrictions..."
                            rows={2}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
                        />
                    </div>

                    {/* Submit button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-4 rounded-xl text-sm transition duration-150 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed mt-2 flex items-center justify-center gap-2"
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                <span>Creating Account…</span>
                            </>
                        ) : (
                            'Sign Up'
                        )}
                    </button>
                </form>

                <p className="text-xs text-center text-gray-500 mt-6">
                    Already have an account?{' '}
                    <Link to="/login" className="text-primary-600 hover:underline font-semibold">
                        Log In
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default SignupPage;
