const express = require('express');
const router = express.Router();
const calendarController = require('../controllers/calendar.controller');

// Get events
router.get('/student/:userId/events', calendarController.getStudentEvents);
router.get('/student/:userId/upcoming', calendarController.getUpcomingEvents);
router.get('/student/:userId/deadlines', calendarController.getDeadlines);
router.get('/:eventId/detail', calendarController.getEventDetail);

// Mentor/Admin routes - Event management
router.post('/create', calendarController.createEvent);
router.put('/:eventId', calendarController.updateEvent);
router.delete('/:eventId', calendarController.deleteEvent);

// Student routes - Reminders
router.post('/:eventId/student/:userId/reminder', calendarController.setEventReminder);

module.exports = router;
