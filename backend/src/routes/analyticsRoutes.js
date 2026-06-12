const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

router.use(requireAuth);
// Apply requireRole middleware to all routes below this (only creators can access analytics)
router.use(requireRole(['creator', 'admin']));

router.get('/', analyticsController.getCreatorAnalytics);

module.exports = router;
