const { verifyAccessToken } = require('../utils/authUtils');
const { query } = require('../db');

// Extracts cookies manually to avoid dependency overhead
function getCookies(req) {
  const cookies = {};
  if (req.headers.cookie) {
    req.headers.cookie.split(';').forEach(cookie => {
      const parts = cookie.split('=');
      if (parts.length >= 2) {
        cookies[parts[0].trim()] = parts.slice(1).join('=').trim();
      }
    });
  }
  return cookies;
}

// Authenticate JWT middleware
async function requireAuth(req, res, next) {
  try {
    let token = null;

    // 1. Try reading token from Authorization header
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    // 2. If not found, try reading from secure accessToken cookie
    if (!token) {
      const cookies = getCookies(req);
      token = cookies.accessToken;
    }

    if (!token) {
      return res.status(401).json({ error: 'Authentication required. No token provided.' });
    }

    const decoded = verifyAccessToken(token);
    if (!decoded) {
      return res.status(401).json({ error: 'Authentication failed. Token is invalid or expired.' });
    }

    // Fetch latest user details from DB to make sure status is active and role is fresh
    const userRes = await query(
      'SELECT id, email, username, role, status, email_verified FROM users WHERE id = $1',
      [decoded.id]
    );

    if (userRes.rows.length === 0) {
      return res.status(401).json({ error: 'User account no longer exists.' });
    }

    const user = userRes.rows[0];

    if (user.status !== 'active') {
      return res.status(403).json({ error: `Your account is ${user.status}. Access denied.` });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Internal server error during authentication.' });
  }
}

// Enforce specific roles (e.g. admin or creator)
function requireRole(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: `Access forbidden. Required roles: [${allowedRoles.join(', ')}]. Current role: ${req.user.role}` 
      });
    }

    next();
  };
}

module.exports = {
  requireAuth,
  requireRole,
  getCookies
};
