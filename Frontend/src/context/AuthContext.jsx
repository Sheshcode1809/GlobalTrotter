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

    const signup = async (userData) => {
        await api.signup(userData);
        // Automatically login after signup
        return login({ email: userData.email, password: userData.password });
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
