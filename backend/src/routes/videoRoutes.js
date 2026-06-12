const express = require('express');
const { getAllVideos, getVideoById, uploadVideo, searchVideos } = require('../controllers/videoController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', requireAuth, getAllVideos);
router.get('/search', requireAuth, searchVideos);
router.get('/:id', requireAuth, getVideoById);

// Optionally require 'creator' or 'admin' role here later, but for now any authenticated user can upload
router.post('/', requireAuth, uploadVideo);

module.exports = router;
