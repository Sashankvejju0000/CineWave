const express = require('express');
const { requireAuth } = require('../middleware/authMiddleware');
const playlistController = require('../controllers/playlistController');

const router = express.Router();

// All playlist routes require authentication
router.use(requireAuth);

// Create playlist
router.post('/', playlistController.createPlaylist);

// Get user's playlists
router.get('/', playlistController.getUserPlaylists);

// Get playlist with videos
router.get('/:playlistId', playlistController.getPlaylistVideos);

// Add video to playlist
router.post('/:playlistId/videos', playlistController.addVideoToPlaylist);

// Remove video from playlist
router.delete('/:playlistId/videos/:videoId', playlistController.removeVideoFromPlaylist);

// Update playlist
router.put('/:playlistId', playlistController.updatePlaylist);

// Delete playlist
router.delete('/:playlistId', playlistController.deletePlaylist);

module.exports = router;
