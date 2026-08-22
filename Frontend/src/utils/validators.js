// src/utils/validators.js
// Shared validation helpers — reused across Login, Signup, CreateTripModal

export const isRequired = (value) =>
    typeof value === 'string' && value.trim().length > 0;

export const isValidEmail = (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export const isValidPhone = (value) =>
    /^\d{10}$/.test(value.trim());

export const isMinLength = (value, min) =>
    typeof value === 'string' && value.trim().length >= min;

export const isDateNotBefore = (date, minDate) => {
    if (!date || !minDate) return true;
    return new Date(date) >= new Date(minDate);
};

export const isTodayOrLater = (date) => {
    if (!date) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(date) >= today;
};

export const isValidPassword = (password) =>
    typeof password === 'string' && password.length >= 6;

export const passwordsMatch = (password, confirmPassword) =>
    password === confirmPassword;

// Image file validation
export const isValidImageFile = (file) => {
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    return file && validTypes.includes(file.type);
};

export const isValidImageSize = (file, maxSizeBytes = 5 * 1024 * 1024) => {
    return file && file.size <= maxSizeBytes;
};
