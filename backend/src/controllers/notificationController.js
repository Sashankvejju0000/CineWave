const { query } = require('../db');

// Get user notifications
exports.getNotifications = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const { unread_only } = req.query;

    let sql = 'SELECT * FROM notifications WHERE recipient_id = $1';
    const params = [user_id];

    if (unread_only === 'true') {
      sql += ' AND is_read = false';
    }

    sql += ' ORDER BY created_at DESC LIMIT 50';

    const result = await query(sql, params);

    res.json({ success: true, count: result.rowCount, data: result.rows });
  } catch (err) {
    next(err);
  }
};

// Mark notification as read
exports.markAsRead = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const { notificationId } = req.params;

    const sql = `
      UPDATE notifications 
      SET is_read = true, read_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND recipient_id = $2
      RETURNING *
    `;

    const result = await query(sql, [notificationId, user_id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    res.json({ success: true, notification: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res, next) => {
  try {
    const user_id = req.user.id;

    const sql = `
      UPDATE notifications 
      SET is_read = true, read_at = CURRENT_TIMESTAMP
      WHERE recipient_id = $1 AND is_read = false
    `;

    await query(sql, [user_id]);

    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    next(err);
  }
};

// Create notification (internal use)
exports.createNotification = async (recipient_id, notification_type, title, message, related_id, action_url) => {
  try {
    const sql = `
      INSERT INTO notifications (recipient_id, notification_type, title, message, related_id, action_url)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const result = await query(sql, [recipient_id, notification_type, title, message, related_id, action_url]);
    return result.rows[0];
  } catch (err) {
    console.error('Failed to create notification:', err);
  }
};

// Delete notification
exports.deleteNotification = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const { notificationId } = req.params;

    const sql = `
      DELETE FROM notifications 
      WHERE id = $1 AND recipient_id = $2
    `;

    await query(sql, [notificationId, user_id]);

    res.json({ success: true, message: 'Notification deleted' });
  } catch (err) {
    next(err);
  }
};

// Get unread count
exports.getUnreadCount = async (req, res, next) => {
  try {
    const user_id = req.user.id;

    const sql = `
      SELECT COUNT(*) as unread_count 
      FROM notifications 
      WHERE recipient_id = $1 AND is_read = false
    `;

    const result = await query(sql, [user_id]);

    res.json({ success: true, unread_count: parseInt(result.rows[0].unread_count, 10) });
  } catch (err) {
    next(err);
  }
};
