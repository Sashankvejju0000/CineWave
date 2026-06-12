const express = require('express');
const router = express.Router();
const creatorController = require('../controllers/creatorController');
const { requireAuth } = require('../middleware/authMiddleware');

// Get a creator's public profile and videos by username
router.get('/:username', creatorController.getCreatorProfile);

// Subscription routes (require authentication)
router.use(requireAuth);
router.post('/subscribe', creatorController.toggleSubscription);
router.get('/subscribe/:creatorId', creatorController.checkSubscription);
router.get('/subscriptions/videos', creatorController.getSubscribedVideos);

module.exports = router;
