const { query } = require('../db');

// Watch History
exports.logWatchHistory = async (req, res, next) => {
  try {
    const { video_id, playback_position } = req.body;
    const user_id = req.user.id;

    if (!video_id) return res.status(400).json({ error: 'Video ID required' });

    const sql = `
      INSERT INTO watch_history (user_id, video_id, playback_position, last_watched_at) 
      VALUES ($1, $2, $3, CURRENT_TIMESTAMP) 
      ON CONFLICT (user_id, video_id) 
      DO UPDATE SET 
        playback_position = EXCLUDED.playback_position,
        last_watched_at = CURRENT_TIMESTAMP
    `;
    // Pass 0 if playback_position is not provided
    await query(sql, [user_id, video_id, playback_position || 0]);

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

exports.getWatchHistory = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const sql = `
      SELECT v.*, wh.last_watched_at, wh.playback_position 
      FROM watch_history wh 
      JOIN videos v ON wh.video_id = v.id 
      WHERE wh.user_id = $1 
      ORDER BY wh.last_watched_at DESC
    `;
    const result = await query(sql, [user_id]);

    res.json({ success: true, count: result.rowCount, data: result.rows });
  } catch (err) {
    next(err);
  }
};

exports.checkHistory = async (req, res, next) => {
  try {
    const { videoId } = req.params;
    const user_id = req.user.id;

    const sql = `SELECT playback_position FROM watch_history WHERE user_id = $1 AND video_id = $2`;
    const result = await query(sql, [user_id, videoId]);

    if (result.rowCount > 0) {
      res.json({ success: true, playback_position: result.rows[0].playback_position });
    } else {
      res.json({ success: true, playback_position: 0 });
    }
  } catch (err) {
    next(err);
  }
};

// Saved Videos (My List)
exports.toggleSavedVideo = async (req, res, next) => {
  try {
    const { video_id } = req.body;
    const user_id = req.user.id;

    if (!video_id) return res.status(400).json({ error: 'Video ID required' });

    // Check if it already exists
    const checkSql = `SELECT * FROM saved_videos WHERE user_id = $1 AND video_id = $2`;
    const checkResult = await query(checkSql, [user_id, video_id]);

    if (checkResult.rowCount > 0) {
      // It exists, so we remove it
      const delSql = `DELETE FROM saved_videos WHERE user_id = $1 AND video_id = $2`;
      await query(delSql, [user_id, video_id]);
      return res.json({ success: true, message: 'Removed from My List', isSaved: false });
    } else {
      // It doesn't exist, so we add it
      const insSql = `INSERT INTO saved_videos (user_id, video_id) VALUES ($1, $2)`;
      await query(insSql, [user_id, video_id]);
      return res.json({ success: true, message: 'Added to My List', isSaved: true });
    }
  } catch (err) {
    next(err);
  }
};

exports.getSavedVideos = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const sql = `
      SELECT v.*, sv.added_at 
      FROM saved_videos sv 
      JOIN videos v ON sv.video_id = v.id 
      WHERE sv.user_id = $1 
      ORDER BY sv.added_at DESC
    `;
    const result = await query(sql, [user_id]);

    res.json({ success: true, count: result.rowCount, data: result.rows });
  } catch (err) {
    next(err);
  }
};

// Check if a specific video is saved
exports.checkSavedVideo = async (req, res, next) => {
  try {
    const { videoId } = req.params;
    const user_id = req.user.id;

    const sql = `SELECT * FROM saved_videos WHERE user_id = $1 AND video_id = $2`;
    const result = await query(sql, [user_id, videoId]);

    res.json({ success: true, isSaved: result.rowCount > 0 });
  } catch (err) {
    next(err);
  }
};
