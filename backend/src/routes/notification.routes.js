const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');

// Get notifications
router.get('/:userId', notificationController.getNotifications);
router.get('/:userId/unread-count', notificationController.getUnreadCount);

// Mark as read
router.put('/:notificationId/read', notificationController.markAsRead);
router.put('/:userId/read-all', notificationController.markAllAsRead);

// Delete notification
router.delete('/:notificationId', notificationController.deleteNotification);

// Bulk send (for mentors/admins)
router.post('/bulk-send', notificationController.sendBulkNotification);

module.exports = router;
