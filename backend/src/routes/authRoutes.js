const express = require('express');
const router = express.Router();
const {
  signup,
  verifyEmail,
  login,
  refreshToken,
  logout
} = require('../controllers/authController');
const { generateToken } = require('../middleware/csrfMiddleware');

// GET /csrf-token
router.get('/csrf-token', (req, res) => {
  res.json({ csrfToken: generateToken(req, res) });
});

// Signup
router.post('/signup', signup);

// Email Verification (Supports both GET and POST, and query param/route param formats)
router.get('/verify-email/:token', verifyEmail);
router.post('/verify-email/:token', verifyEmail);
router.get('/verify-email', verifyEmail);
router.post('/verify-email', verifyEmail);

// Login
router.post('/login', login);

// Token Refresh
router.post('/refresh-token', refreshToken);

// Logout
router.post('/logout', logout);

module.exports = router;
