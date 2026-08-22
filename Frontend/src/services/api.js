// src/services/api.js
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

function getAccessToken() {
    return localStorage.getItem('access_token');
}

function getRefreshToken() {
    return localStorage.getItem('refresh_token');
}

export function setTokens(access_token, refresh_token) {
    if (access_token) localStorage.setItem('access_token', access_token);
    if (refresh_token) localStorage.setItem('refresh_token', refresh_token);
}

export function clearTokens() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
}

async function request(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    const token = getAccessToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    let response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    // If 401 Unauthorized, attempt refresh token once
    if (response.status === 401 && getRefreshToken()) {
        try {
            const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh_token: getRefreshToken() }),
            });

            if (refreshRes.ok) {
                const data = await refreshRes.json();
                setTokens(data.access_token, data.refresh_token);
                // Retry original request with new token
                headers['Authorization'] = `Bearer ${data.access_token}`;
                response = await fetch(`${BASE_URL}${endpoint}`, {
                    ...options,
                    headers,
                });
            } else {
                clearTokens();
            }
        } catch {
            clearTokens();
        }
    }

    if (!response.ok) {
        let errorData;
        try {
            errorData = await response.json();
        } catch {
            errorData = { detail: `API error: ${response.status} ${response.statusText}` };
        }
        const message = typeof errorData.detail === 'string'
            ? errorData.detail
            : Array.isArray(errorData.detail)
                ? errorData.detail.map((e) => e.msg).join(', ')
                : 'An unexpected error occurred.';
        throw new Error(message);
    }

    return response.json();
}

export const api = {
    // Auth endpoints
    login: async (credentials) => {
        // Backend expects { email, password }
        const payload = {
            email: credentials.email || credentials.username,
            password: credentials.password,
        };
        const res = await request('/auth/login', {
            method: 'POST',
            body: JSON.stringify(payload),
        });
        setTokens(res.access_token, res.refresh_token);
        return res;
    },

    signup: async (userData) => {
        // Backend expects { first_name, last_name, email, phone_number, city, country, password, additional_info }
        const payload = {
            first_name: userData.firstName,
            last_name: userData.lastName,
            email: userData.email,
            phone_number: userData.phone || userData.phoneNumber,
            city: userData.city,
            country: userData.country,
            password: userData.password,
            additional_info: userData.additionalInfo || null,
        };
        return request('/auth/signup', {
            method: 'POST',
            body: JSON.stringify(payload),
        });
    },

    getMe: () => request('/auth/me'),

    // Trips endpoints
    getTrips: () => request('/trips'),

    createTrip: (tripData) => {
        const payload = {
            name: tripData.tripName || tripData.name,
            place: tripData.place,
            start_date: tripData.startDate || tripData.start_date,
            end_date: tripData.endDate || tripData.end_date,
        };
        return request('/trips', {
            method: 'POST',
            body: JSON.stringify(payload),
        });
    },

    getTripById: (id) => request(`/trips/${id}`),

    searchCities: (query) =>
        Promise.resolve([
            { id: '1', name: 'Tokyo, Japan' },
            { id: '2', name: 'Paris, France' },
            { id: '3', name: 'New York, USA' },
            { id: '4', name: 'Kyoto, Japan' },
        ].filter((c) => c.name.toLowerCase().includes(query.toLowerCase()))),
};
