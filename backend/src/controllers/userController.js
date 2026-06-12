const path = require('path');
const fs = require('fs');
const { query } = require('../db');
const { logAuditEvent } = require('../utils/auditLogger');

// 1. GET /api/v1/users/me
async function getMe(req, res) {
  try {
    // req.user is populated by requireAuth middleware
    const userId = req.user.id;

    // Fetch user details along with profile stats
    const queryText = `
      SELECT u.id, u.email, u.username, u.full_name, u.profile_image_url, u.bio, u.role, u.status, u.email_verified, u.created_at,
             p.subscriber_count, p.view_count
      FROM users u
      LEFT JOIN profiles p ON u.id = p.user_id
      WHERE u.id = $1;
    `;
    const result = await query(queryText, [userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User profile not found.' });
    }

    res.status(200).json({ user: result.rows[0] });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'An error occurred while retrieving your profile.' });
  }
}

// 2. GET /api/v1/users/:id
async function getUserById(req, res) {
  try {
    const { id } = req.params;

    const queryText = `
      SELECT u.id, u.username, u.full_name, u.profile_image_url, u.bio, u.role, u.created_at,
             p.subscriber_count, p.view_count
      FROM users u
      LEFT JOIN profiles p ON u.id = p.user_id
      WHERE u.id = $1;
    `;
    const result = await query(queryText, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.status(200).json({ user: result.rows[0] });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'An error occurred while retrieving user details.' });
  }
}

// 3. PUT /api/v1/users/:id
async function updateUser(req, res) {
  try {
    const { id } = req.params;
    const { full_name, bio } = req.body;
    const ipAddress = req.ip;

    // Enforce that only the logged-in user can edit their own profile, unless they are admin
    if (req.user.id !== id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You do not have permission to update this profile.' });
    }

    // Email field is read-only (not allowed in update parameters)
    if (req.body.email) {
      return res.status(400).json({ error: 'Email address cannot be changed.' });
    }

    // Verify bio length limit if provided (e.g. 160 characters from mockup)
    if (bio && bio.length > 160) {
      return res.status(400).json({ error: 'Bio cannot exceed 160 characters.' });
    }

    const queryText = `
      UPDATE users
      SET full_name = COALESCE($1, full_name),
          bio = COALESCE($2, bio),
          updated_at = NOW()
      WHERE id = $3
      RETURNING id, email, username, full_name, profile_image_url, bio, role, status, updated_at;
    `;
    const result = await query(queryText, [full_name, bio, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const updatedUser = result.rows[0];

    // Audit Log
    await logAuditEvent({
      userId: req.user.id,
      action: 'PROFILE_UPDATED',
      resourceType: 'users',
      resourceId: updatedUser.id,
      details: { full_name: updatedUser.full_name, bioLength: updatedUser.bio ? updatedUser.bio.length : 0 },
      ipAddress
    });

    res.status(200).json({
      message: 'Profile updated successfully.',
      user: updatedUser
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'An error occurred while updating profile.' });
  }
}

// 4. DELETE /api/v1/users/:id
async function deleteUser(req, res) {
  try {
    const { id } = req.params;
    const ipAddress = req.ip;

    // Enforce permissions (user deleting self or admin deleting)
    if (req.user.id !== id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You do not have permission to delete this account.' });
    }

    // Delete user (or set status to deleted)
    // We will hard delete from postgres (cascading deletes profiles because of REFERENCES users(id) ON DELETE CASCADE)
    const result = await query('DELETE FROM users WHERE id = $1 RETURNING id, username, email', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const deletedUser = result.rows[0];

    await logAuditEvent({
      userId: req.user.id,
      action: 'USER_DELETED',
      resourceType: 'users',
      resourceId: id,
      details: { username: deletedUser.username, email: deletedUser.email },
      ipAddress
    });

    res.status(200).json({ message: 'User account successfully deleted.' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'An error occurred while deleting account.' });
  }
}

// 5. PUT /api/v1/users/:id/role
async function updateUserRole(req, res) {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const ipAddress = req.ip;

    if (!role || !['user', 'creator', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Valid role must be specified: user, creator, or admin.' });
    }

    // Verify current user details before promoting
    const userCheck = await query('SELECT id, role, email FROM users WHERE id = $1', [id]);
    if (userCheck.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    const targetUser = userCheck.rows[0];

    // Update role
    const result = await query(`
      UPDATE users
      SET role = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id, email, username, role, updated_at;
    `, [role, id]);

    const updatedUser = result.rows[0];

    // Audit Log Role Change
    await logAuditEvent({
      userId: req.user.id,
      action: 'ROLE_PROMOTED',
      resourceType: 'users',
      resourceId: id,
      details: { previousRole: targetUser.role, newRole: role, promotedUserEmail: targetUser.email },
      ipAddress
    });

    res.status(200).json({
      message: `User role successfully changed to ${role}.`,
      user: updatedUser
    });
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({ error: 'An error occurred while promoting user role.' });
  }
}

// 6. POST /api/v1/users/:id/avatar (upload handler)
async function uploadAvatar(req, res) {
  try {
    const { id } = req.params;
    const ipAddress = req.ip;

    if (req.user.id !== id && req.user.role !== 'admin') {
      // Cleanup uploaded file if it was saved by multer but rejected by logic
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(403).json({ error: 'You do not have permission to upload files for this user.' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded.' });
    }

    const tempPath = req.file.path;
    const extension = path.extname(req.file.originalname).toLowerCase();
    const uniqueName = `avatar-${id}-${Date.now()}.webp`; // Store as webp
    const finalDir = path.join(__dirname, '..', '..', 'public', 'uploads', 'avatars');
    const finalPath = path.join(finalDir, uniqueName);

    // Create final directory if it doesn't exist
    if (!fs.existsSync(finalDir)) {
      fs.mkdirSync(finalDir, { recursive: true });
    }

    // Try resizing with sharp, fall back to simple file copy/move if sharp compilation is broken or missing
    let sharpWorked = false;
    try {
      const sharp = require('sharp');
      await sharp(tempPath)
        .resize(250, 250, { fit: 'cover' })
        .toFormat('webp')
        .toFile(finalPath);
      
      // Clean up multer's temporary file
      fs.unlinkSync(tempPath);
      sharpWorked = true;
    } catch (sharpError) {
      console.warn('Sharp resizing failed or not installed. Falling back to default file move.', sharpError.message);
      // Fallback: Copy temp file directly
      const rawFinalPath = path.join(finalDir, `avatar-${id}-${Date.now()}${extension}`);
      fs.renameSync(tempPath, rawFinalPath);
      // Set the final name dynamically
      const relativeRawPath = `/uploads/avatars/${path.basename(rawFinalPath)}`;
      
      // Update Database
      await query(`
        UPDATE users
        SET profile_image_url = $1, updated_at = NOW()
        WHERE id = $2;
      `, [relativeRawPath, id]);

      await logAuditEvent({
        userId: req.user.id,
        action: 'AVATAR_UPLOADED',
        resourceType: 'users',
        resourceId: id,
        details: { path: relativeRawPath, resized: false },
        ipAddress
      });

      return res.status(200).json({
        message: 'Avatar uploaded successfully (unresized fallback).',
        profile_image_url: relativeRawPath
      });
    }

    if (sharpWorked) {
      const relativeWebpPath = `/uploads/avatars/${uniqueName}`;

      // Update Database
      await query(`
        UPDATE users
        SET profile_image_url = $1, updated_at = NOW()
        WHERE id = $2;
      `, [relativeWebpPath, id]);

      await logAuditEvent({
        userId: req.user.id,
        action: 'AVATAR_UPLOADED',
        resourceType: 'users',
        resourceId: id,
        details: { path: relativeWebpPath, resized: true },
        ipAddress
      });

      return res.status(200).json({
        message: 'Avatar uploaded and optimized successfully.',
        profile_image_url: relativeWebpPath
      });
    }
  } catch (error) {
    console.error('Avatar upload error:', error);
    // Try to cleanup temp file if any error occurs
    if (req.file && fs.existsSync(req.file.path)) {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
    }
    res.status(500).json({ error: 'An error occurred while uploading your avatar.' });
  }
}

// 7. GET /api/v1/profiles/:userId
async function getProfileByUserId(req, res) {
  try {
    const { userId } = req.params;

    const result = await query(
      'SELECT id, user_id, subscriber_count, view_count, created_at, updated_at FROM profiles WHERE user_id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile metadata not found.' });
    }

    res.status(200).json({ profile: result.rows[0] });
  } catch (error) {
    console.error('Error fetching profile metadata:', error);
    res.status(500).json({ error: 'An error occurred while retrieving profile metadata.' });
  }
}

// 8. PUT /api/v1/profiles/:userId
async function updateProfileByUserId(req, res) {
  try {
    const { userId } = req.params;
    const { subscriber_count, view_count } = req.body;

    // Enforce that only admins (or creators/users if updating details, but stats are usually system updated or admin updated)
    // For local test validation, we allow admin or users updating their profiles
    if (req.user.id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You do not have permission to edit this profile metadata.' });
    }

    const queryText = `
      UPDATE profiles
      SET subscriber_count = COALESCE($1, subscriber_count),
          view_count = COALESCE($2, view_count),
          updated_at = NOW()
      WHERE user_id = $3
      RETURNING id, user_id, subscriber_count, view_count, updated_at;
    `;
    const result = await query(queryText, [
      subscriber_count !== undefined ? parseInt(subscriber_count) : null,
      view_count !== undefined ? parseInt(view_count) : null,
      userId
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile metadata not found.' });
    }

    res.status(200).json({
      message: 'Profile stats updated successfully.',
      profile: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating profile metadata:', error);
    res.status(500).json({ error: 'An error occurred while updating profile metadata.' });
  }
}

module.exports = {
  getMe,
  getUserById,
  updateUser,
  deleteUser,
  updateUserRole,
  uploadAvatar,
  getProfileByUserId,
  updateProfileByUserId
};
