const express = require('express');
const router = express.Router();
const interactionController = require('../controllers/interactionController');
const { requireAuth } = require('../middleware/authMiddleware');

// Comments routes
router.get('/videos/:videoId/comments', interactionController.getComments);
router.post('/comments', requireAuth, interactionController.addComment);

// Likes routes
router.get('/videos/:videoId/likes', interactionController.getLikeStatus);
// For getLikeStatus we might want to know the logged in user without throwing an error if they are guest.
// Let's modify the route to optionally extract user if token exists. We can use a custom middleware or just let requireAuth handle it, but wait, if we use requireAuth, guests can't see the total likes!
// We'll create an optional auth middleware if needed, but for now we can just rely on the controller parsing cookies. Actually, standard express doesn't parse req.user unless `requireAuth` is called.
// So let's create a custom "optional auth" inline.

const optionalAuth = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;
    if (!token) return next();
    
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret_key');
    req.user = decoded;
    next();
  } catch (err) {
    next();
  }
};

router.get('/videos/:videoId/likes', optionalAuth, interactionController.getLikeStatus);
router.post('/videos/:videoId/likes', requireAuth, interactionController.toggleLike);

module.exports = router;
