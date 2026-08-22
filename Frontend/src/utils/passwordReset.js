// src/utils/passwordReset.js
// Mock password reset token management using localStorage
// TODO: Replace with real backend calls once email-sending endpoint exists

const TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes

export function generateResetToken(email) {
    const token = crypto.randomUUID();
    const record = { token, email, expiresAt: Date.now() + TOKEN_TTL_MS };
    localStorage.setItem(`gt_reset_${email}`, JSON.stringify(record));
    return token;
}

export function validateResetToken(email, token) {
    const raw = localStorage.getItem(`gt_reset_${email}`);
    if (!raw) return false;
    
    try {
        const record = JSON.parse(raw);
        if (record.token !== token) return false;
        if (Date.now() > record.expiresAt) return false;
        return true;
    } catch {
        return false;
    }
}

export function clearResetToken(email) {
    localStorage.removeItem(`gt_reset_${email}`);
}
