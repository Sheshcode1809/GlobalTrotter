// src/services/api.js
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
    login: (credentials) =>
        request('/login', { method: 'POST', body: JSON.stringify(credentials) }),
    signup: (userData) =>
        request('/signup', { method: 'POST', body: JSON.stringify(userData) }),
    getTrips: () => request('/trips'),
    createTrip: (tripData) =>
        request('/trips', { method: 'POST', body: JSON.stringify(tripData) }),
    getTripById: (id) => request(`/trips/${id}`),
    getTripBudget: (id) => request(`/trips/${id}/budget`),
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
