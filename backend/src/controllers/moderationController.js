const { query } = require('../db');

// Get flagged/reported content
exports.getFlaggedContent = async (req, res, next) => {
  try {
    const { status } = req.query;

    let sql = 'SELECT * FROM content_reports';
    const params = [];

    if (status) {
      sql += ' WHERE status = $1';
      params.push(status);
    }

    sql += ' ORDER BY created_at DESC';

    const result = await query(sql, params);

    res.json({ success: true, count: result.rowCount, data: result.rows });
  } catch (err) {
    next(err);
  }
};

// Create content report
exports.reportContent = async (req, res, next) => {
  try {
    const { content_id, content_type, reason, description } = req.body;
    const reporter_id = req.user.id;

    if (!content_id || !content_type || !reason) {
      return res.status(400).json({ error: 'Content ID, type, and reason are required' });
    }

    const validTypes = ['video', 'comment', 'profile'];
    if (!validTypes.includes(content_type)) {
      return res.status(400).json({ error: 'Invalid content type' });
    }

    const validReasons = ['inappropriate', 'copyrighted', 'harassment', 'spam', 'misleading', 'other'];
    if (!validReasons.includes(reason)) {
      return res.status(400).json({ error: 'Invalid reason' });
    }

    const sql = `
      INSERT INTO content_reports (content_id, content_type, reason, description, reporter_id, status)
      VALUES ($1, $2, $3, $4, $5, 'pending')
      RETURNING *
    `;

    const result = await query(sql, [content_id, content_type, reason, description || null, reporter_id]);

    res.status(201).json({ 
      success: true, 
      message: 'Report submitted successfully',
      report: result.rows[0] 
    });
  } catch (err) {
    next(err);
  }
};

// Update report status
exports.updateReportStatus = async (req, res, next) => {
  try {
    const { reportId } = req.params;
    const { status, action, notes } = req.body;

    const validStatuses = ['pending', 'reviewed', 'approved', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const validActions = ['no_action', 'warn', 'content_removal', 'suspension'];
    if (action && !validActions.includes(action)) {
      return res.status(400).json({ error: 'Invalid action' });
    }

    const sql = `
      UPDATE content_reports 
      SET status = $1, moderator_action = $2, moderator_notes = $3, reviewed_at = CURRENT_TIMESTAMP
      WHERE id = $4
      RETURNING *
    `;

    const result = await query(sql, [status, action || null, notes || null, reportId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.json({ success: true, report: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

// Remove content
exports.removeContent = async (req, res, next) => {
  try {
    const { content_id, content_type } = req.body;

    if (!content_id || !content_type) {
      return res.status(400).json({ error: 'Content ID and type are required' });
    }

    let removedContent = null;

    switch (content_type) {
      case 'video':
        const vidSql = `DELETE FROM videos WHERE id = $1 RETURNING *`;
        const vidResult = await query(vidSql, [content_id]);
        removedContent = vidResult.rows[0];
        break;

      case 'comment':
        const comSql = `DELETE FROM comments WHERE id = $1 RETURNING *`;
        const comResult = await query(comSql, [content_id]);
        removedContent = comResult.rows[0];
        break;

      default:
        return res.status(400).json({ error: 'Unsupported content type' });
    }

    res.json({ success: true, message: 'Content removed', removed: removedContent });
  } catch (err) {
    next(err);
  }
};

// Suspend user
exports.suspendUser = async (req, res, next) => {
  try {
    const { userId, duration, reason } = req.body;

    if (!userId || !duration) {
      return res.status(400).json({ error: 'User ID and suspension duration are required' });
    }

    // Calculate suspension end date
    const suspensionEndDate = new Date(Date.now() + duration * 24 * 60 * 60 * 1000); // duration in days

    const sql = `
      UPDATE users 
      SET status = 'suspended', suspension_until = $1, suspension_reason = $2
      WHERE id = $3
      RETURNING id, username, status, suspension_until
    `;

    const result = await query(sql, [suspensionEndDate, reason || null, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ success: true, message: 'User suspended', user: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

// Get moderation dashboard
exports.getModerationDashboard = async (req, res, next) => {
  try {
    // Get pending reports
    const reportsSql = `
      SELECT COUNT(*) as count FROM content_reports WHERE status = 'pending'
    `;
    const reportsResult = await query(reportsSql);

    // Get suspended users
    const suspendedSql = `
      SELECT COUNT(*) as count FROM users WHERE status = 'suspended'
    `;
    const suspendedResult = await query(suspendedSql);

    // Get removed content count (today)
    const removedSql = `
      SELECT COUNT(*) as count FROM content_reports 
      WHERE status = 'approved' AND reviewed_at >= NOW() - INTERVAL '24 hours'
    `;
    const removedResult = await query(removedSql);

    res.json({
      success: true,
      dashboard: {
        pending_reports: parseInt(reportsResult.rows[0].count, 10),
        suspended_users: parseInt(suspendedResult.rows[0].count, 10),
        removed_today: parseInt(removedResult.rows[0].count, 10)
      }
    });
  } catch (err) {
    next(err);
  }
};
