const { query } = require('../db');

// Get user preferences
exports.getUserPreferences = async (req, res, next) => {
  try {
    const user_id = req.user.id;

    const sql = `
      SELECT 
        up.*,
        u.id as user_id
      FROM user_preferences up
      RIGHT JOIN users u ON up.user_id = u.id
      WHERE u.id = $1
    `;
    const result = await query(sql, [user_id]);

    // If no preferences exist, create defaults
    if (result.rows.length === 0 || !result.rows[0].user_id) {
      const insertSql = `
        INSERT INTO user_preferences (user_id, quality_preference, subtitles_enabled, subtitle_language, notification_emails, content_language)
        VALUES ($1, '1080p', false, 'en', true, 'en')
        RETURNING *
      `;
      const insertResult = await query(insertSql, [user_id]);
      return res.json({ success: true, preferences: insertResult.rows[0] });
    }

    res.json({ success: true, preferences: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

// Update user preferences
exports.updateUserPreferences = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const { 
      quality_preference, 
      subtitles_enabled, 
      subtitle_language, 
      notification_emails,
      content_language,
      autoplay_enabled,
      mature_content_filter
    } = req.body;

    // Validate quality preference
    const validQualities = ['360p', '480p', '720p', '1080p', '4k'];
    if (quality_preference && !validQualities.includes(quality_preference)) {
      return res.status(400).json({ error: 'Invalid quality preference' });
    }

    const sql = `
      INSERT INTO user_preferences (user_id, quality_preference, subtitles_enabled, subtitle_language, notification_emails, content_language, autoplay_enabled, mature_content_filter)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (user_id) 
      DO UPDATE SET 
        quality_preference = COALESCE($2, user_preferences.quality_preference),
        subtitles_enabled = COALESCE($3, user_preferences.subtitles_enabled),
        subtitle_language = COALESCE($4, user_preferences.subtitle_language),
        notification_emails = COALESCE($5, user_preferences.notification_emails),
        content_language = COALESCE($6, user_preferences.content_language),
        autoplay_enabled = COALESCE($7, user_preferences.autoplay_enabled),
        mature_content_filter = COALESCE($8, user_preferences.mature_content_filter),
        updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `;

    const result = await query(sql, [
      user_id, 
      quality_preference,
      subtitles_enabled,
      subtitle_language,
      notification_emails,
      content_language,
      autoplay_enabled !== undefined ? autoplay_enabled : true,
      mature_content_filter !== undefined ? mature_content_filter : true
    ]);

    res.json({ success: true, preferences: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

// Get quality options
exports.getQualityOptions = async (req, res, next) => {
  try {
    const qualityOptions = [
      { label: '360p', value: '360p', bitrate: '500k' },
      { label: '480p', value: '480p', bitrate: '1m' },
      { label: '720p', value: '720p', bitrate: '2.5m' },
      { label: '1080p', value: '1080p', bitrate: '5m' },
      { label: '4K', value: '4k', bitrate: '15m' }
    ];

    res.json({ success: true, options: qualityOptions });
  } catch (err) {
    next(err);
  }
};

// Get subtitle languages
exports.getSubtitleLanguages = async (req, res, next) => {
  try {
    const languages = [
      { code: 'en', name: 'English' },
      { code: 'es', name: 'Spanish' },
      { code: 'fr', name: 'French' },
      { code: 'de', name: 'German' },
      { code: 'it', name: 'Italian' },
      { code: 'pt', name: 'Portuguese' },
      { code: 'ru', name: 'Russian' },
      { code: 'ja', name: 'Japanese' },
      { code: 'zh', name: 'Chinese' },
      { code: 'ko', name: 'Korean' }
    ];

    res.json({ success: true, languages });
  } catch (err) {
    next(err);
  }
};
