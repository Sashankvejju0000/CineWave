const { query } = require('../db');

exports.getAllVideos = async (req, res) => {
  try {
    const { category } = req.query;
    let text = 'SELECT v.*, u.username as uploader_name FROM videos v LEFT JOIN users u ON v.uploader_id = u.id';
    let params = [];

    if (category) {
      text += ' WHERE v.category = $1';
      params.push(category);
    }
    
    text += ' ORDER BY v.created_at DESC';

    const result = await query(text, params);
    
    // Group videos by category for the Netflix-style UI
    let grouped = result.rows.reduce((acc, video) => {
      const cat = video.category || 'Uncategorized';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(video);
      return acc;
    }, {});

    // RECS: Check watch history to build "Recommended for You"
    if (req.user && req.user.id && !category) {
      const histResult = await query('SELECT v.category FROM watch_history wh JOIN videos v ON wh.video_id = v.id WHERE wh.user_id = $1 ORDER BY wh.last_watched_at DESC LIMIT 5', [req.user.id]);
      
      if (histResult.rowCount > 0) {
        // Find top category
        const cats = histResult.rows.map(r => r.category);
        const topCat = cats.sort((a,b) => cats.filter(v => v===a).length - cats.filter(v => v===b).length).pop();
        
        if (topCat && grouped[topCat]) {
          grouped['Recommended for You'] = [...grouped[topCat]].sort(() => 0.5 - Math.random()).slice(0, 5);
        }
      }
    }

    res.json({
      success: true,
      data: result.rows,
      grouped: grouped
    });
  } catch (error) {
    console.error('Error fetching videos:', error);
    res.status(500).json({ error: 'Failed to fetch videos' });
  }
};

exports.searchVideos = async (req, res) => {
  try {
    const { q, category, sort } = req.query;
    
    // Fallback simple search for JSON simulator
    // To support complex search in PostgreSQL:
    // SELECT * FROM videos WHERE title ILIKE '%q%'
    let text = 'SELECT v.*, u.username as uploader_name FROM videos v LEFT JOIN users u ON v.uploader_id = u.id WHERE 1=1';
    let params = [];
    let paramIndex = 1;

    if (q) {
      text += ` AND v.title ILIKE $${paramIndex}`;
      params.push(`%${q}%`);
      paramIndex++;
    }

    if (category && category !== 'All') {
      text += ` AND v.category = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }

    if (sort === 'oldest') {
      text += ' ORDER BY v.created_at ASC';
    } else if (sort === 'popular') {
      text += ' ORDER BY v.views DESC';
    } else {
      text += ' ORDER BY v.created_at DESC';
    }

    const result = await query(text, params);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error searching videos:', error);
    res.status(500).json({ error: 'Failed to search videos' });
  }
};

exports.getVideoById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query('SELECT * FROM videos WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Video not found' });
    }

    // Increment views (optional, might want to debounce this in production)
    await query('UPDATE videos SET views = views + 1 WHERE id = $1', [id]);
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error fetching video:', error);
    res.status(500).json({ error: 'Failed to fetch video' });
  }
};

exports.uploadVideo = async (req, res) => {
  try {
    const { title, description, video_url, thumbnail_url, category } = req.body;
    
    if (!title || !video_url) {
      return res.status(400).json({ error: 'Title and video_url are required' });
    }

    const uploader_id = req.user.id; // From authMiddleware

    const result = await query(`
      INSERT INTO videos (title, description, video_url, thumbnail_url, category, uploader_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `, [title, description || null, video_url, thumbnail_url || null, category || 'Uncategorized', uploader_id]);

    res.status(201).json({
      success: true,
      message: 'Video uploaded successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error uploading video:', error);
    res.status(500).json({ error: 'Failed to upload video' });
  }
};
