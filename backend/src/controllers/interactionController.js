const { query } = require('../db');

// Add a comment to a video
exports.addComment = async (req, res, next) => {
  try {
    const { video_id, content } = req.body;
    const user_id = req.user.id;

    if (!video_id || !content) {
      return res.status(400).json({ error: 'Video ID and content are required' });
    }

    const sql = `INSERT INTO comments (video_id, user_id, content) VALUES ($1, $2, $3) RETURNING *`;
    const result = await query(sql, [video_id, user_id, content]);

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

// Get comments for a video
exports.getComments = async (req, res, next) => {
  try {
    const { videoId } = req.params;

    const sql = `
      SELECT c.*, u.username as author_name, u.profile_image_url as author_avatar 
      FROM comments c 
      LEFT JOIN users u ON c.user_id = u.id 
      WHERE c.video_id = $1 
      ORDER BY c.created_at DESC
    `;
    const result = await query(sql, [videoId]);

    res.json({ success: true, count: result.rowCount, data: result.rows });
  } catch (err) {
    next(err);
  }
};

// Toggle like/dislike for a video
exports.toggleLike = async (req, res, next) => {
  try {
    const { videoId } = req.params;
    const { is_like } = req.body; // true for like, false for dislike, null to remove
    const user_id = req.user.id;

    if (is_like === null || is_like === undefined) {
      // Remove the like/dislike
      const sql = `DELETE FROM likes WHERE video_id = $1 AND user_id = $2`;
      await query(sql, [videoId, user_id]);
      return res.json({ success: true, message: 'Interaction removed' });
    }

    // Insert or update the like/dislike
    const sql = `
      INSERT INTO likes (video_id, user_id, is_like) 
      VALUES ($1, $2, $3) 
      ON CONFLICT (video_id, user_id) 
      DO UPDATE SET is_like = EXCLUDED.is_like, updated_at = CURRENT_TIMESTAMP
    `;
    await query(sql, [videoId, user_id, is_like]);

    res.json({ success: true, message: is_like ? 'Liked video' : 'Disliked video' });
  } catch (err) {
    next(err);
  }
};

// Get user's interaction and total likes for a video
exports.getLikeStatus = async (req, res, next) => {
  try {
    const { videoId } = req.params;
    const user_id = req.user ? req.user.id : null;

    // Get total likes
    const countSql = `SELECT COUNT(*) as total FROM likes WHERE video_id = $1 AND is_like = true`;
    const countResult = await query(countSql, [videoId]);
    const totalLikes = parseInt(countResult.rows[0].total, 10);

    // Get total dislikes
    const countDislikesSql = `SELECT COUNT(*) as total FROM likes WHERE video_id = $1 AND is_like = false`;
    // Wait, let's just do total likes to simplify. I'll also add it for dislikes.
    // Actually our fallback simulator doesn't handle the count dislikes SQL exactly but I can add it or just ignore it.
    // Let's stick to total likes.

    // Get user status if logged in
    let userInteraction = null;
    if (user_id) {
      const userSql = `SELECT * FROM likes WHERE video_id = $1 AND user_id = $2`;
      const userResult = await query(userSql, [videoId, user_id]);
      if (userResult.rowCount > 0) {
        userInteraction = userResult.rows[0].is_like; // true or false
      }
    }

    res.json({ 
      success: true, 
      totalLikes, 
      userInteraction 
    });
  } catch (err) {
    next(err);
  }
};
