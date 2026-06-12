const express = require('express');
const router = express.Router();
const libraryController = require('../controllers/libraryController');
const { requireAuth } = require('../middleware/authMiddleware');

router.use(requireAuth);

// Watch History
router.get('/history', libraryController.getWatchHistory);
router.get('/history/:videoId', libraryController.checkHistory);
router.post('/history', libraryController.logWatchHistory);

// Saved Videos (My List)
router.get('/saved', libraryController.getSavedVideos);
router.post('/saved', libraryController.toggleSavedVideo);
router.get('/saved/:videoId', libraryController.checkSavedVideo);

module.exports = router;
