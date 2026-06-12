// StreamFlow API Service Client

const API_BASE = '/api/v1';

export const authService = {
  // Signup
  async signup({ email, password, full_name, username, role }) {
    const response = await fetch(`${API_BASE}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, full_name, username, role })
    });
    return response.json();
  },

  // Verify Email
  async verifyEmail(token) {
    const response = await fetch(`${API_BASE}/auth/verify-email?token=${token}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    return response.json();
  },

  // Login
  async login(email, password) {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return response.json();
  },

  // Refresh Token
  async refreshToken() {
    const response = await fetch(`${API_BASE}/auth/refresh-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    return response.json();
  },

  // Logout
  async logout() {
    const response = await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    return response.json();
  },

  // Fetch logged in profile details
  async getProfile() {
    const response = await fetch(`${API_BASE}/users/me`);
    return response.json();
  },

  // Fetch specific user
  async getUser(id) {
    const response = await fetch(`${API_BASE}/users/${id}`);
    return response.json();
  },

  // Update profile textual details
  async updateProfile(id, data) {
    const response = await fetch(`${API_BASE}/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  // Upload avatar image
  async uploadAvatar(id, file) {
    const formData = new FormData();
    formData.append('avatar', file);

    const response = await fetch(`${API_BASE}/users/${id}/avatar`, {
      method: 'POST',
      body: formData // Note: browser automatically sets Content-Type to multipart/form-data
    });
    return response.json();
  },

  // Delete account
  async deleteAccount(id) {
    const response = await fetch(`${API_BASE}/users/${id}`, {
      method: 'DELETE'
    });
    return response.json();
  },

  // Change user role (Admin only)
  async updateUserRole(id, role) {
    const response = await fetch(`${API_BASE}/users/${id}/role`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role })
    });
    return response.json();
  },

  // Fetch statistics (Profiles table)
  async getProfileStats(userId) {
    const response = await fetch(`${API_BASE}/profiles/${userId}`);
    return response.json();
  },

  // Update statistics (Profiles table)
  async updateProfileStats(userId, data) {
    const response = await fetch(`${API_BASE}/profiles/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return response.json();
  }
};
