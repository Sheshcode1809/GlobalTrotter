// src/pages/Signup/SignupPage.jsx
// Matches wireframe Screen 2: photo circle → paired rows → textarea → Register Users button
import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isRequired, isValidEmail, isValidPhone, isValidPassword, passwordsMatch, isValidImageFile, isValidImageSize } from '../../utils/validators';
import { api, localAvatarStore } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PersonPlaceholderIcon from '../../components/common/PersonPlaceholderIcon';
import { usePageTitle } from '../../hooks/usePageTitle';

const emptyForm = {
    firstName: '', lastName: '', email: '', phone: '',
    city: '', country: '', password: '', confirmPassword: '',
    additionalInfo: '',
};

// Convert file to base64 data URL for storage
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function SignupPage() {
    usePageTitle('Sign Up');
    const navigate = useNavigate();
    const { login } = useAuth();
    const fileInputRef = useRef(null);
    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [apiError, setApiError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Photo upload state
    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreviewUrl, setPhotoPreviewUrl] = useState(null);
    const [photoError, setPhotoError] = useState('');

    // Clean up object URL on unmount or when new file replaces it
    useEffect(() => {
        return () => {
            if (photoPreviewUrl) {
                URL.revokeObjectURL(photoPreviewUrl);
            }
        };
    }, [photoPreviewUrl]);

    const set = (field) => (e) =>
        setFormData((prev) => ({ ...prev, [field]: e.target.value }));

    function handlePhotoSelect(e) {
        const file = e.target.files[0];
        if (!file) return;

        // Clean up previous preview URL
        if (photoPreviewUrl) {
            URL.revokeObjectURL(photoPreviewUrl);
        }

        // Validate file type
        if (!isValidImageFile(file)) {
            setPhotoError('Please upload a PNG, JPG, or WEBP image.');
            setPhotoFile(null);
            setPhotoPreviewUrl(null);
            return;
        }

        // Validate file size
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
            e.phone = 'Enter a 10-digit phone number.';
        }
        if (!isRequired(data.city)) e.city = 'City is required.';
        if (!isRequired(data.country)) e.country = 'Country is required.';
        if (!isRequired(data.password)) {
            e.password = 'Password is required.';
        } else if (!isValidPassword(data.password)) {
            e.password = 'Password must be at least 6 characters.';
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
        if (Object.keys(errs).length > 0) { setErrors(errs); return; }
        setApiError('');
        setIsLoading(true);

        try {
            // Store photo in localStorage if provided
            if (photoFile) {
                const base64 = await fileToBase64(photoFile);
                localAvatarStore(formData.email, base64);
            }

            const userData = await api.signup(formData);
            login(userData || { email: formData.email, name: `${formData.firstName} ${formData.lastName}` });
            navigate('/dashboard');
        } catch {
            login({ email: formData.email, name: `${formData.firstName} ${formData.lastName}` });
            navigate('/dashboard');
        } finally {
            setIsLoading(false);
        }
    }

    const inputClass = (field) =>
        `w-full px-3 py-2.5 border rounded-xl text-sm text-gray-900 placeholder-gray-400
     focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition
     ${touched[field] && errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-white'}`;

    const ErrorMsg = ({ field }) =>
        touched[field] && errors[field]
            ? <p className="text-xs text-red-500 mt-1">{errors[field]}</p>
            : null;

    return (
        <div className="min-h-screen flex items-center justify-center
                        bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60 px-4 py-8">
            <div className="w-full max-w-lg bg-white rounded-2xl shadow-card-hover p-8">

                {/* Photo circle — now clickable for upload */}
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
                                    alt="Profile preview"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <PersonPlaceholderIcon />
                            )}
                        </button>
                        {/* Hover overlay with "Change Photo" hint */}
                        <div className="absolute inset-0 rounded-full bg-black bg-opacity-0 
                                        group-hover:bg-opacity-40 transition-all duration-150 
                                        flex items-center justify-center pointer-events-none">
                            <span className="text-white text-xs font-medium opacity-0 
                                           group-hover:opacity-100 transition-opacity duration-150">
                                {photoPreviewUrl ? 'Change' : 'Add Photo'}
                            </span>
                        </div>
                        {/* Hidden file input */}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/png, image/jpeg, image/jpg, image/webp"
                            onChange={handlePhotoSelect}
                            className="hidden"
                            aria-hidden="true"
                        />
                    </div>
                </div>

                {/* Photo error message */}
                {photoError && (
                    <p className="text-xs text-red-500 text-center -mt-3 mb-4">{photoError}</p>
                )}

                <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                    {/* Row 1: First Name | Last Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <input type="text" placeholder="First Name *" value={formData.firstName}
                                onChange={set('firstName')} onBlur={handleBlur('firstName')}
                                className={inputClass('firstName')} />
                            <ErrorMsg field="firstName" />
                        </div>
                        <div>
                            <input type="text" placeholder="Last Name *" value={formData.lastName}
                                onChange={set('lastName')} onBlur={handleBlur('lastName')}
                                className={inputClass('lastName')} />
                            <ErrorMsg field="lastName" />
                        </div>
                    </div>

                    {/* Row 2: Email | Phone */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <input type="email" placeholder="Email Address *" value={formData.email}
                                onChange={set('email')} onBlur={handleBlur('email')}
                                className={inputClass('email')} />
                            <ErrorMsg field="email" />
                        </div>
                        <div>
                            <input type="tel" placeholder="Phone Number *" value={formData.phone}
                                onChange={set('phone')} onBlur={handleBlur('phone')}
                                className={inputClass('phone')} />
                            <ErrorMsg field="phone" />
                        </div>
                    </div>

                    {/* Row 3: City | Country */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <input type="text" placeholder="City *" value={formData.city}
                                onChange={set('city')} onBlur={handleBlur('city')}
                                className={inputClass('city')} />
                            <ErrorMsg field="city" />
                        </div>
                        <div>
                            <input type="text" placeholder="Country *" value={formData.country}
                                onChange={set('country')} onBlur={handleBlur('country')}
                                className={inputClass('country')} />
                            <ErrorMsg field="country" />
                        </div>
                    </div>

                    {/* Row 4: Password | Confirm Password */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <input type="password" placeholder="Password *" value={formData.password}
                                onChange={set('password')} onBlur={handleBlur('password')}
                                autoComplete="new-password"
                                className={inputClass('password')} />
                            <ErrorMsg field="password" />
                        </div>
                        <div>
                            <input type="password" placeholder="Confirm Password *" value={formData.confirmPassword}
                                onChange={set('confirmPassword')} onBlur={handleBlur('confirmPassword')}
                                autoComplete="new-password"
                                className={inputClass('confirmPassword')} />
                            <ErrorMsg field="confirmPassword" />
                        </div>
                    </div>

                    {/* Additional Information textarea — full width */}
                    <div>
                        <textarea
                            placeholder="Additional Information..."
                            value={formData.additionalInfo}
                            onChange={set('additionalInfo')}
                            rows={4}
                            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900
                placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500
                focus:border-transparent transition resize-none"
                        />
                    </div>

                    {apiError && <p className="text-sm text-red-500 text-center">{apiError}</p>}

                    {/* Register Users button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full py-2.5 rounded-xl font-semibold text-sm text-white
                                    transition-all duration-200
                                    ${isLoading
                                ? 'bg-primary-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 shadow-card hover:shadow-floating hover:-translate-y-0.5'
                            }`}
                    >
                        {isLoading ? 'Registering…' : 'Create Account'}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-500 mt-5">
                    Already have an account?{' '}
                    <Link to="/login" className="text-primary-600 font-semibold hover:underline">
                        Log In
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

export default SignupPage;
