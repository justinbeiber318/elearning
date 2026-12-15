const pool = require('../config/db');

// GET all notifications for a user
const getNotifications = async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 20, offset = 0 } = req.query;

    const query = `
      SELECT n.*, u.full_name as sender_name, u.email as sender_email
      FROM notifications n
      LEFT JOIN users u ON n.sender_id = u.id
      WHERE n.user_id = $1
      ORDER BY n.created_at DESC
      LIMIT $2 OFFSET $3
    `;
    const result = await pool.query(query, [userId, limit, offset]);
    
    const countQuery = `SELECT COUNT(*) FROM notifications WHERE user_id = $1`;
    const countResult = await pool.query(countQuery, [userId]);
    
    res.json({
      notifications: result.rows,
      total: parseInt(countResult.rows[0].count)
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
};

// GET unread notification count
const getUnreadCount = async (req, res) => {
  try {
    const { userId } = req.params;
    const query = `SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_read = FALSE`;
    const result = await pool.query(query, [userId]);
    res.json({ unread_count: parseInt(result.rows[0].count) });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ error: 'Failed to fetch unread count' });
  }
};

// MARK notification as read
const markAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const query = `
      UPDATE notifications 
      SET is_read = TRUE, read_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;
    const result = await pool.query(query, [notificationId]);
    res.json({ message: 'Notification marked as read', notification: result.rows[0] });
  } catch (error) {
    console.error('Error marking notification:', error);
    res.status(500).json({ error: 'Failed to mark notification' });
  }
};

// MARK all notifications as read
const markAllAsRead = async (req, res) => {
  try {
    const { userId } = req.params;
    const query = `
      UPDATE notifications 
      SET is_read = TRUE, read_at = CURRENT_TIMESTAMP
      WHERE user_id = $1 AND is_read = FALSE
      RETURNING *
    `;
    const result = await pool.query(query, [userId]);
    res.json({ message: 'All notifications marked as read', count: result.rows.length });
  } catch (error) {
    console.error('Error marking all notifications:', error);
    res.status(500).json({ error: 'Failed to mark all notifications' });
  }
};

// CREATE notification (called internally by other controllers)
const createNotification = async (userId, senderId, courseId, notificationType, title, message, relatedId, relatedType) => {
  try {
    const query = `
      INSERT INTO notifications (user_id, sender_id, course_id, notification_type, title, message, related_id, related_type)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    const result = await pool.query(query, [userId, senderId, courseId, notificationType, title, message, relatedId, relatedType]);
    return result.rows[0];
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

// DELETE notification
const deleteNotification = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const query = `DELETE FROM notifications WHERE id = $1 RETURNING *`;
    const result = await pool.query(query, [notificationId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    res.json({ message: 'Notification deleted' });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({ error: 'Failed to delete notification' });
  }
};

// SEND notification to multiple students (batch)
const sendBulkNotification = async (req, res) => {
  try {
    const { studentIds, courseId, notificationType, title, message, senderId } = req.body;
    
    const notifications = [];
    for (const studentId of studentIds) {
      const notification = await createNotification(studentId, senderId, courseId, notificationType, title, message, null, null);
      notifications.push(notification);
    }
    
    res.status(201).json({ message: 'Notifications sent', count: notifications.length });
  } catch (error) {
    console.error('Error sending bulk notifications:', error);
    res.status(500).json({ error: 'Failed to send notifications' });
  }
};

module.exports = {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  createNotification,
  deleteNotification,
  sendBulkNotification
};
