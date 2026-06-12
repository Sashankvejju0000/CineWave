const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/authMiddleware');
const {
  getProfileByUserId,
  updateProfileByUserId
} = require('../controllers/userController');

// Retrieve and update channel metric details
router.get('/:userId', requireAuth, getProfileByUserId);
router.put('/:userId', requireAuth, updateProfileByUserId);

module.exports = router;
