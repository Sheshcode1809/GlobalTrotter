// src/context/AuthContext.jsx
// Lightweight auth state backed by localStorage — mock persistence until backend ships session/token system
// Pattern: build the real plumbing now (React Context + login/logout methods), swap localStorage for real API later

import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // On mount, restore auth state from localStorage
    useEffect(() => {
        const stored = localStorage.getItem('gt_auth_user');
        if (stored) {
            try {
                setUser(JSON.parse(stored));
            } catch {
                // Invalid JSON in storage — clear it
                localStorage.removeItem('gt_auth_user');
            }
        }
        setIsLoading(false);
    }, []);

    function login(userData) {
        localStorage.setItem('gt_auth_user', JSON.stringify(userData));
        setUser(userData);
    }

    function logout() {
        localStorage.removeItem('gt_auth_user');
        setUser(null);
    }

    const value = {
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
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
