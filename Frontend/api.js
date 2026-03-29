/* ═══════════════════════════════════════════════════
   FrameHire — api.js
   Centralized API utility functions
   ═══════════════════════════════════════════════════ */

const API_BASE = 'http://127.0.0.1:8000';

/**
 * Get auth headers with JWT token
 */
function getAuthHeaders() {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
}

/**
 * Fetch all freelancers with optional filters
 * @param {Object} filters - { min_price, max_price, is_available }
 * @returns {Promise<Array>}
 */
async function fetchFreelancers(filters = {}) {
    const params = new URLSearchParams();
    if (filters.min_price !== undefined && filters.min_price !== '') {
        params.append('min_price', filters.min_price);
    }
    if (filters.max_price !== undefined && filters.max_price !== '') {
        params.append('max_price', filters.max_price);
    }
    if (filters.is_available !== undefined && filters.is_available !== '') {
        params.append('is_available', filters.is_available);
    }

    const queryStr = params.toString();
    const url = `${API_BASE}/freelancer/${queryStr ? '?' + queryStr : ''}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch freelancers');
    return res.json();
}

/**
 * Fetch a single freelancer's public profile by user_id
 * @param {string|number} userId
 * @returns {Promise<Object>}
 */
async function fetchFreelancerProfile(userId) {
    const res = await fetch(`${API_BASE}/freelancer/profile/${userId}`);
    if (!res.ok) {
        if (res.status === 404) throw new Error('Profile not found');
        throw new Error('Failed to fetch profile');
    }
    return res.json();
}

/**
 * Create a freelancer profile (requires auth)
 * @param {Object} profileData - { bio, skills, experience_years, category, portfolio_link, price_per_project }
 * @returns {Promise<Object>}
 */
async function createFreelancerProfile(profileData) {
    const res = await fetch(`${API_BASE}/freelancer/profile`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(profileData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || JSON.stringify(data));
    return data;
}

/**
 * Fetch the logged-in user's freelancer profile
 * @returns {Promise<Object>}
 */
async function fetchMyFreelancerProfile() {
    const res = await fetch(`${API_BASE}/freelancer/me`, {
        headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch your profile');
    return res.json();
}

/**
 * Fetch current user info from /auth/me
 * @returns {Promise<Object>}
 */
async function fetchCurrentUser() {
    const res = await fetch(`${API_BASE}/auth/me`, {
        headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Not authenticated');
    return res.json();
}
