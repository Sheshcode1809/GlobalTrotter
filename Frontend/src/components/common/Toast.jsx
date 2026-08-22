// src/components/common/Toast.jsx
// Lightweight toast notification system.
// Usage: wrap your app in <ToastProvider>, then call useToast().showToast('message')
// from any child component; toasts auto-dismiss after 3 s.

import { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const showToast = useCallback((message, type = 'success') => {
        const id = Date.now() + Math.random();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 3000);
    }, []);

    const dismiss = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const typeStyles = {
        success: 'bg-white border-l-4 border-primary-500 text-gray-800',
        error: 'bg-white border-l-4 border-red-500 text-gray-800',
        info: 'bg-white border-l-4 border-indigo-400 text-gray-800',
    };

    const typeIcon = {
        success: '✅',
        error: '❌',
        info: 'ℹ️',
    };

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}

            {/* Toast container — fixed bottom-right */}
            <div
                aria-live="polite"
                className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 pointer-events-none"
            >
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={`
                            pointer-events-auto flex items-center gap-3 min-w-[260px] max-w-sm
                            px-4 py-3 rounded-2xl shadow-floating
                            ${typeStyles[toast.type] || typeStyles.success}
                            animate-toast-in
                        `}
                    >
                        <span className="text-lg leading-none flex-shrink-0">
                            {typeIcon[toast.type] || typeIcon.success}
                        </span>
                        <p className="text-sm font-medium flex-1">{toast.message}</p>
                        <button
                            onClick={() => dismiss(toast.id)}
                            className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
                            aria-label="Dismiss notification"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
    return ctx;
}

export default ToastProvider;
