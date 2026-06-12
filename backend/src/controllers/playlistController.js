const { query } = require('../db');

// Create new playlist
exports.createPlaylist = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const user_id = req.user.id;

    if (!name) {
      return res.status(400).json({ error: 'Playlist name is required' });
    }

    const sql = `
      INSERT INTO playlists (user_id, name, description) 
      VALUES ($1, $2, $3) 
      RETURNING id, name, description, created_at
    `;
    const result = await query(sql, [user_id, name, description || null]);

    if (result.rows.length === 0) {
      return res.status(500).json({ error: 'Failed to create playlist' });
    }

    res.status(201).json({ 
      success: true, 
      message: 'Playlist created successfully',
      playlist: result.rows[0] 
    });
  } catch (err) {
    next(err);
  }
};

// Get user playlists
exports.getUserPlaylists = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const sql = `
      SELECT p.*, 
             COUNT(pp.video_id) as video_count 
      FROM playlists p
      LEFT JOIN playlist_videos pp ON p.id = pp.playlist_id
      WHERE p.user_id = $1
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `;
    const result = await query(sql, [user_id]);

    res.json({ success: true, count: result.rowCount, data: result.rows });
  } catch (err) {
    next(err);
  }
};

// Get playlist details with videos
exports.getPlaylistVideos = async (req, res, next) => {
  try {
    const { playlistId } = req.params;
    
    // Get playlist info
    const plSql = `SELECT * FROM playlists WHERE id = $1`;
    const plResult = await query(plSql, [playlistId]);
    
    if (plResult.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    // Get videos in playlist
    const vidSql = `
      SELECT v.*, pp.added_at
      FROM playlist_videos pp
      JOIN videos v ON pp.video_id = v.id
      WHERE pp.playlist_id = $1
      ORDER BY pp.added_at DESC
    `;
    const vidResult = await query(vidSql, [playlistId]);

    res.json({ 
      success: true,
      playlist: plResult.rows[0],
      videos: vidResult.rows,
      count: vidResult.rowCount
    });
  } catch (err) {
    next(err);
  }
};

// Add video to playlist
exports.addVideoToPlaylist = async (req, res, next) => {
  try {
    const { playlist_id, video_id } = req.body;
    const user_id = req.user.id;

    if (!playlist_id || !video_id) {
      return res.status(400).json({ error: 'Playlist ID and Video ID are required' });
    }

    // Check ownership
    const plSql = `SELECT user_id FROM playlists WHERE id = $1`;
    const plResult = await query(plSql, [playlist_id]);
    
    if (plResult.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    if (plResult.rows[0].user_id !== user_id) {
      return res.status(403).json({ error: 'You do not own this playlist' });
    }

    // Check if video already exists
    const checkSql = `SELECT * FROM playlist_videos WHERE playlist_id = $1 AND video_id = $2`;
    const checkResult = await query(checkSql, [playlist_id, video_id]);

    if (checkResult.rowCount > 0) {
      return res.status(400).json({ error: 'Video already in playlist' });
    }

    // Add video
    const insSql = `
      INSERT INTO playlist_videos (playlist_id, video_id) 
      VALUES ($1, $2)
      RETURNING *
    `;
    const insResult = await query(insSql, [playlist_id, video_id]);

    res.json({ 
      success: true, 
      message: 'Video added to playlist',
      data: insResult.rows[0] 
    });
  } catch (err) {
    next(err);
  }
};

// Remove video from playlist
exports.removeVideoFromPlaylist = async (req, res, next) => {
  try {
    const { playlistId, videoId } = req.params;
    const user_id = req.user.id;

    // Check ownership
    const plSql = `SELECT user_id FROM playlists WHERE id = $1`;
    const plResult = await query(plSql, [playlistId]);
    
    if (plResult.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    if (plResult.rows[0].user_id !== user_id) {
      return res.status(403).json({ error: 'You do not own this playlist' });
    }

    const delSql = `
      DELETE FROM playlist_videos 
      WHERE playlist_id = $1 AND video_id = $2
    `;
    await query(delSql, [playlistId, videoId]);

    res.json({ success: true, message: 'Video removed from playlist' });
  } catch (err) {
    next(err);
  }
};

// Update playlist
exports.updatePlaylist = async (req, res, next) => {
  try {
    const { playlistId } = req.params;
    const { name, description } = req.body;
    const user_id = req.user.id;

    // Check ownership
    const plSql = `SELECT user_id FROM playlists WHERE id = $1`;
    const plResult = await query(plSql, [playlistId]);
    
    if (plResult.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    if (plResult.rows[0].user_id !== user_id) {
      return res.status(403).json({ error: 'You do not own this playlist' });
    }

    const updSql = `
      UPDATE playlists 
      SET name = $1, description = $2
      WHERE id = $3
      RETURNING *
    `;
    const updResult = await query(updSql, [name, description, playlistId]);

    res.json({ success: true, playlist: updResult.rows[0] });
  } catch (err) {
    next(err);
  }
};

// Delete playlist
exports.deletePlaylist = async (req, res, next) => {
  try {
    const { playlistId } = req.params;
    const user_id = req.user.id;

    // Check ownership
    const plSql = `SELECT user_id FROM playlists WHERE id = $1`;
    const plResult = await query(plSql, [playlistId]);
    
    if (plResult.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    if (plResult.rows[0].user_id !== user_id) {
      return res.status(403).json({ error: 'You do not own this playlist' });
    }

    // Delete playlist and associated videos
    const delVidSql = `DELETE FROM playlist_videos WHERE playlist_id = $1`;
    await query(delVidSql, [playlistId]);

    const delPlSql = `DELETE FROM playlists WHERE id = $1`;
    await query(delPlSql, [playlistId]);

    res.json({ success: true, message: 'Playlist deleted' });
  } catch (err) {
    next(err);
  }
};
