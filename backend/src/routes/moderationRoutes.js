const express = require('express');
const { requireAuth } = require('../middleware/authMiddleware');
const moderationController = require('../controllers/moderationController');

const router = express.Router();

// Middleware to check admin role (optional, can be added to specific routes)
function requireAdmin(req, res, next) {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ error: 'Admin access required' });
  }
}

// Report content (any authenticated user)
router.post('/report', requireAuth, moderationController.reportContent);

// Admin routes
router.get('/reports', requireAuth, moderationController.getFlaggedContent);
router.put('/reports/:reportId', requireAuth, moderationController.updateReportStatus);
router.post('/remove-content', requireAuth, moderationController.removeContent);
router.post('/suspend-user', requireAuth, moderationController.suspendUser);
router.get('/dashboard', requireAuth, moderationController.getModerationDashboard);

module.exports = router;
