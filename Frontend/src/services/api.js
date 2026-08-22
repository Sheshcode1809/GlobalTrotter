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
    searchCities: (query) =>
        request(`/cities?search=${encodeURIComponent(query)}`),
};
