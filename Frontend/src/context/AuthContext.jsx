// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { api, clearTokens } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('access_token');
        if (token) {
            api.getMe()
                .then((profile) => setUser(profile))
                .catch(() => {
                    clearTokens();
                    setUser(null);
                })
                .finally(() => setIsLoading(false));
        } else {
            setIsLoading(false);
        }
    }, []);

    const login = async (credentials) => {
        await api.login(credentials);
        const profile = await api.getMe();
        setUser(profile);
        return profile;
    };

    const signup = async (formData) => {
        await api.signup(formData);
        return login({ email: formData.email, password: formData.password });
    };

    const updateProfile = async (profileData) => {
        const updated = await api.updateProfile(profileData);
        setUser(updated);
        return updated;
    };

    const logout = () => {
        clearTokens();
        setUser(null);
    };

    const value = {
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        signup,
        updateProfile,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error('useAuth must be used inside AuthProvider');
    }
    return ctx;
}
