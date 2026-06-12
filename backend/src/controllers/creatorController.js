const { query } = require('../db');

// Get creator profile info and their videos
exports.getCreatorProfile = async (req, res, next) => {
  try {
    const { username } = req.params;

    // 1. Get user details
    const userSql = `SELECT id, username, full_name, bio, profile_image_url, role FROM users WHERE username = $1`;
    const userResult = await query(userSql, [username]);
    
    if (userResult.rowCount === 0) {
      return res.status(404).json({ error: 'Creator not found' });
    }
    
    const creator = userResult.rows[0];

    // 2. Get subscriber count
    const subSql = `SELECT COUNT(*) as count FROM subscriptions WHERE creator_id = $1`;
    const subResult = await query(subSql, [creator.id]);
    creator.subscriber_count = parseInt(subResult.rows[0].count, 10);

    // 3. Get creator's videos
    const vidSql = `SELECT * FROM videos WHERE uploader_id = $1 ORDER BY created_at DESC`;
    const vidResult = await query(vidSql, [creator.id]);

    res.json({ 
      success: true, 
      creator,
      videos: vidResult.rows 
    });
  } catch (err) {
    next(err);
  }
};

// Check if current user is subscribed
exports.checkSubscription = async (req, res, next) => {
  try {
    const { creatorId } = req.params;
    const subscriber_id = req.user.id;

    const sql = `SELECT * FROM subscriptions WHERE subscriber_id = $1 AND creator_id = $2`;
    const result = await query(sql, [subscriber_id, creatorId]);

    res.json({ success: true, isSubscribed: result.rowCount > 0 });
  } catch (err) {
    next(err);
  }
};

// Toggle subscription
exports.toggleSubscription = async (req, res, next) => {
  try {
    const { creator_id } = req.body;
    const subscriber_id = req.user.id;

    if (!creator_id) return res.status(400).json({ error: 'Creator ID required' });
    if (creator_id === subscriber_id) return res.status(400).json({ error: 'Cannot subscribe to yourself' });

    const checkSql = `SELECT * FROM subscriptions WHERE subscriber_id = $1 AND creator_id = $2`;
    const checkResult = await query(checkSql, [subscriber_id, creator_id]);

    if (checkResult.rowCount > 0) {
      // Unsubscribe
      const delSql = `DELETE FROM subscriptions WHERE subscriber_id = $1 AND creator_id = $2`;
      await query(delSql, [subscriber_id, creator_id]);
      return res.json({ success: true, message: 'Unsubscribed', isSubscribed: false });
    } else {
      // Subscribe
      const insSql = `INSERT INTO subscriptions (subscriber_id, creator_id) VALUES ($1, $2)`;
      await query(insSql, [subscriber_id, creator_id]);
      return res.json({ success: true, message: 'Subscribed', isSubscribed: true });
    }
  } catch (err) {
    next(err);
  }
};

// Get videos from subscribed creators
exports.getSubscribedVideos = async (req, res, next) => {
  try {
    const subscriber_id = req.user.id;
    
    // In PostgreSQL, this would be:
    // SELECT v.* FROM videos v JOIN subscriptions s ON v.uploader_id = s.creator_id WHERE s.subscriber_id = $1 ORDER BY v.created_at DESC
    const sql = `SELECT v.* FROM videos v JOIN subscriptions s ON v.uploader_id = s.creator_id WHERE s.subscriber_id = $1 ORDER BY v.created_at DESC`;
    const result = await query(sql, [subscriber_id]);

    res.json({ success: true, count: result.rowCount, data: result.rows });
  } catch (err) {
    next(err);
  }
};
