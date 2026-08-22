// src/services/api.js
import * as localDb from './localDb';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

async function request(endpoint, options = {}) {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
        headers: { 'Content-Type': 'application/json', ...options.headers },
        ...options,
    });
    if (!res.ok) {
        throw new Error(`API error: ${res.status} ${res.statusText}`);
    }
    return res.json();
}

export const api = {
    login: ({ username, password }) => {
        const user = localDb.authenticateUser(username, password);
        return user ? Promise.resolve(user) : Promise.reject(new Error('Invalid demo credentials'));
    },
    signup: (userData) => Promise.resolve(localDb.createUser(userData)),
    getTrips: () => Promise.resolve(localDb.getAllTrips()),
    createTrip: (payload) => Promise.resolve(localDb.createTrip(payload)),
    getTripById: (id) => {
        const trip = localDb.getTripById(id);
        return trip ? Promise.resolve(trip) : Promise.reject(new Error('Trip not found'));
    },
    getTripBudget: (id) => Promise.resolve(localDb.getItineraryByTripId(id)),
    updateTrip: (id, updates) => Promise.resolve(localDb.updateTrip(id, updates)),
    updateItinerary: (id, itinerary) => Promise.resolve(localDb.updateItinerary(id, itinerary)),
    deleteTrip: (id) => Promise.resolve(localDb.deleteTrip(id)),
    getUsers: () => Promise.resolve(localDb.getAllUsers()),
    deleteUser: (email) => Promise.resolve(localDb.deleteUser(email)),
    searchCities: (query) =>
        request(`/cities?search=${encodeURIComponent(query)}`),
};

// Local avatar lookup — mock persistence layer until backend adds file storage
// Keyed by username/email; returns base64 data URL or null
export const localAvatarLookup = (usernameOrEmail) => {
    if (!usernameOrEmail?.trim()) return null;
    return localStorage.getItem(`gt_avatar_${usernameOrEmail.trim()}`) || null;
};

// Store avatar to localStorage — used during signup
export const localAvatarStore = (usernameOrEmail, base64DataUrl) => {
    if (!usernameOrEmail?.trim() || !base64DataUrl) return;
    localStorage.setItem(`gt_avatar_${usernameOrEmail.trim()}`, base64DataUrl);
};

// Password reset functions — mock until backend ships email-sending endpoint
import { generateResetToken, validateResetToken, clearResetToken } from '../utils/passwordReset';

export const requestPasswordReset = (email) => {
    // TODO: replace with a real backend call once an email-sending endpoint exists.
    const token = generateResetToken(email);
    return Promise.resolve({ token }); // resolved locally, no network call yet
};

export const isResetTokenValid = (email, token) => validateResetToken(email, token);

export const resetPassword = ({ email, token, newPassword }) => {
    // TODO: replace with a real backend call once a reset endpoint exists.
    if (!validateResetToken(email, token)) {
        return Promise.reject(new Error('Invalid or expired token'));
    }
    clearResetToken(email);
    localDb.updatePassword(email, newPassword);
    return Promise.resolve({ success: true });
};
