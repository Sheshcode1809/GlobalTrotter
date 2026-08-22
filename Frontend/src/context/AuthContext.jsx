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
        // credentials: { email, password } or { username, password }
        await api.login(credentials);
        const profile = await api.getMe();
        setUser(profile);
        return profile;
    };

    const signup = async (formData) => {
        await api.signup(formData);
        // Automatically login with registered email & password
        return login({ email: formData.email, password: formData.password });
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
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
