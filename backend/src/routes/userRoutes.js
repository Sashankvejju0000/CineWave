const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const {
  getMe,
  getUserById,
  updateUser,
  deleteUser,
  updateUserRole,
  uploadAvatar
} = require('../controllers/userController');

// User self info
router.get('/me', requireAuth, getMe);

// Get specific user profile details
router.get('/:id', requireAuth, getUserById);

// Update user details
router.put('/:id', requireAuth, updateUser);

// Delete account
router.delete('/:id', requireAuth, deleteUser);

// Promote role (Admin only)
router.put('/:id/role', requireAuth, requireRole(['admin']), updateUserRole);

// Upload profile avatar
router.post('/:id/avatar', requireAuth, upload.single('avatar'), uploadAvatar);

module.exports = router;
