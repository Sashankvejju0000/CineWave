const express = require('express');
const { requireAuth } = require('../middleware/authMiddleware');
const preferencesController = require('../controllers/preferencesController');

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

// Get user preferences
router.get('/', preferencesController.getUserPreferences);

// Update user preferences
router.put('/', preferencesController.updateUserPreferences);

// Get quality options
router.get('/options/quality', preferencesController.getQualityOptions);

// Get subtitle languages
router.get('/options/languages', preferencesController.getSubtitleLanguages);

module.exports = router;
