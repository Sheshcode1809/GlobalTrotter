const BASE_URL = import.meta.env.VITE_API_BASE_URL !== undefined && import.meta.env.VITE_API_BASE_URL !== ''
    ? import.meta.env.VITE_API_BASE_URL
    : (import.meta.env.MODE === 'development' ? 'http://localhost:8000' : '');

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

    if (response.status === 401 && getRefreshToken() && endpoint !== '/auth/refresh') {
        try {
            const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh_token: getRefreshToken() }),
            });

            if (refreshRes.ok) {
                const data = await refreshRes.json();
                setTokens(data.access_token, data.refresh_token);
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
                ? errorData.detail
                    .map((e) => {
                        const field = e.loc ? e.loc[e.loc.length - 1] : '';
                        return field ? `${field}: ${e.msg}` : e.msg;
                    })
                    .join('; ')
                : 'An unexpected error occurred.';
        throw new Error(message);
    }

    return response.json();
}

export const api = {
    // ── Auth Endpoints ─────────────────────────────────────────────────────────
    login: async (credentials) => {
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
        const payload = {
            first_name: userData.firstName || userData.first_name || '',
            last_name: userData.lastName || userData.last_name || '',
            email: userData.email || '',
            phone_number: userData.phone || userData.phoneNumber || userData.phone_number || '',
            city: userData.city || '',
            country: userData.country || '',
            password: userData.password || '',
            additional_info: userData.additionalInfo || userData.additional_info || null,
        };
        return request('/auth/signup', {
            method: 'POST',
            body: JSON.stringify(payload),
        });
    },

    getMe: () => request('/auth/me'),

    updateProfile: (profileData) =>
        request('/auth/me', {
            method: 'PUT',
            body: JSON.stringify(profileData),
        }),

    forgotPassword: (email) =>
        request('/auth/forgot-password', {
            method: 'POST',
            body: JSON.stringify({ email }),
        }),

    resetPassword: ({ token, newPassword }) =>
        request('/auth/reset-password', {
            method: 'POST',
            body: JSON.stringify({ token, new_password: newPassword }),
        }),

    // ── Trips Endpoints ────────────────────────────────────────────────────────
    getTrips: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return request(`/trips${query ? `?${query}` : ''}`);
    },

    createTrip: (tripData) => {
        const payload = {
            title: tripData.tripName || tripData.title || tripData.name,
            destination_name: tripData.place || tripData.destination_name || 'Destination',
            country: tripData.country || 'Global',
            start_date: tripData.startDate || tripData.start_date,
            end_date: tripData.endDate || tripData.end_date,
            budget: tripData.budget ? parseFloat(tripData.budget) : null,
            notes: tripData.notes || null,
        };
        return request('/trips', {
            method: 'POST',
            body: JSON.stringify(payload),
        });
    },

    getTripById: (id) => request(`/trips/${id}`).catch(() => request(`/trips/public/${id}`)),

    getPublicTripById: (id) => request(`/trips/public/${id}`),

    cloneTrip: (id) => request(`/trips/${id}/clone`, { method: 'POST' }),

    updateTrip: (id, updates) =>
        request(`/trips/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updates),
        }),

    deleteTrip: (id) =>
        request(`/trips/${id}`, {
            method: 'DELETE',
        }),

    getTripBudget: (id) =>
        request(`/trips/${id}/itineraries`).catch(() => request(`/trips/public/${id}/itineraries`)).catch(() => ({ days: [], stops: [] })),

    updateItinerary: (id, itineraryData) =>
        request(`/trips/${id}/itineraries`, {
            method: 'POST',
            body: JSON.stringify(itineraryData),
        }).catch(() => itineraryData),

    // ── Explore / Destinations ──────────────────────────────────────────────────
    getBanners: () => request('/landing/banners'),

    getDestinations: () => request('/landing/destinations'),

    searchCities: async (query) => {
        const destinations = await request('/landing/destinations');
        return destinations.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()));
    },

    // ── Community ──────────────────────────────────────────────────────────────
    getCommunityPosts: () => request('/community/posts'),

    createCommunityPost: (postData) =>
        request('/community/posts', {
            method: 'POST',
            body: JSON.stringify(postData),
        }),

    likeCommunityPost: (id) =>
        request(`/community/posts/${id}/like`, {
            method: 'POST',
        }),

    // ── Analytics ──────────────────────────────────────────────────────────────
    getAnalyticsSummary: () => request('/analytics/summary'),

    // ── Admin ──────────────────────────────────────────────────────────────────
    adminLogin: async (credentials) => {
        const res = await request('/admin/login', {
            method: 'POST',
            body: JSON.stringify(credentials),
        });
        setTokens(res.access_token, res.refresh_token);
        return res;
    },

    getAdminStats: () => request('/admin/stats'),

    getUsers: () => request('/admin/users'),

    deleteUser: (email) =>
        request(`/admin/users/${encodeURIComponent(email)}`, {
            method: 'DELETE',
        }),
};

export const localAvatarLookup = (usernameOrEmail) => {
    if (!usernameOrEmail?.trim()) return null;
    return localStorage.getItem(`gt_avatar_${usernameOrEmail.trim()}`) || null;
};

export const localAvatarStore = (usernameOrEmail, base64DataUrl) => {
    if (!usernameOrEmail?.trim() || !base64DataUrl) return;
    localStorage.setItem(`gt_avatar_${usernameOrEmail.trim()}`, base64DataUrl);
};
