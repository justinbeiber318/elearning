const pool = require('../config/db');

// GET calendar events for a student's courses
const getStudentEvents = async (req, res) => {
  try {
    const { userId } = req.params;
    const { startDate, endDate } = req.query;

    let query = `
      SELECT ce.*, c.title as course_title, u.full_name as created_by_name
      FROM calendar_events ce
      JOIN courses c ON ce.course_id = c.id
      JOIN users u ON ce.created_by = u.id
      WHERE ce.course_id IN (
        SELECT DISTINCT course_id FROM mentor_student_assignments WHERE student_id = $1 AND status = 'active'
      )
    `;
    
    const params = [userId];
    
    if (startDate && endDate) {
      query += ` AND ce.start_date >= $2 AND ce.end_date <= $3`;
      params.push(startDate, endDate);
    }
    
    query += ` ORDER BY ce.start_date ASC`;
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching calendar events:', error);
    res.status(500).json({ error: 'Failed to fetch calendar events' });
  }
};

// GET upcoming events (next 30 days)
const getUpcomingEvents = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const query = `
      SELECT ce.*, c.title as course_title, u.full_name as created_by_name
      FROM calendar_events ce
      JOIN courses c ON ce.course_id = c.id
      JOIN users u ON ce.created_by = u.id
      WHERE ce.course_id IN (
        SELECT DISTINCT course_id FROM mentor_student_assignments WHERE student_id = $1 AND status = 'active'
      )
      AND ce.start_date >= CURRENT_DATE 
      AND ce.start_date <= CURRENT_DATE + INTERVAL '30 days'
      ORDER BY ce.start_date ASC
      LIMIT 10
    `;
    
    const result = await pool.query(query, [userId]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching upcoming events:', error);
    res.status(500).json({ error: 'Failed to fetch upcoming events' });
  }
};

// GET event details
const getEventDetail = async (req, res) => {
  try {
    const { eventId } = req.params;
    
    const query = `
      SELECT ce.*, c.title as course_title, u.full_name as created_by_name
      FROM calendar_events ce
      JOIN courses c ON ce.course_id = c.id
      JOIN users u ON ce.created_by = u.id
      WHERE ce.id = $1
    `;
    
    const result = await pool.query(query, [eventId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching event detail:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
};

// CREATE calendar event (mentor/admin)
const createEvent = async (req, res) => {
  try {
    const { courseId, title, description, event_type, start_date, end_date, location, is_mandatory, createdById } = req.body;
    
    const query = `
      INSERT INTO calendar_events (course_id, created_by, title, description, event_type, start_date, end_date, location, is_mandatory)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    
    const result = await pool.query(query, [courseId, createdById, title, description, event_type, start_date, end_date, location, is_mandatory]);
    res.status(201).json({ message: 'Event created', event: result.rows[0] });
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
};

// UPDATE calendar event
const updateEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { title, description, event_type, start_date, end_date, location, is_mandatory } = req.body;
    
    const query = `
      UPDATE calendar_events 
      SET title = $1, description = $2, event_type = $3, start_date = $4, end_date = $5, location = $6, is_mandatory = $7
      WHERE id = $8
      RETURNING *
    `;
    
    const result = await pool.query(query, [title, description, event_type, start_date, end_date, location, is_mandatory, eventId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    res.json({ message: 'Event updated', event: result.rows[0] });
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ error: 'Failed to update event' });
  }
};

// DELETE calendar event
const deleteEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    
    const query = `DELETE FROM calendar_events WHERE id = $1 RETURNING *`;
    const result = await pool.query(query, [eventId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    res.json({ message: 'Event deleted' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
};

// SET event reminder
const setEventReminder = async (req, res) => {
  try {
    const { eventId, userId } = req.params;
    const { reminder_time } = req.body;
    
    const query = `
      INSERT INTO calendar_reminders (event_id, student_id, reminder_time)
      VALUES ($1, $2, $3)
      ON CONFLICT (event_id, student_id) DO UPDATE SET reminder_time = $3
      RETURNING *
    `;
    
    const result = await pool.query(query, [eventId, userId, reminder_time]);
    res.json({ message: 'Reminder set', reminder: result.rows[0] });
  } catch (error) {
    console.error('Error setting reminder:', error);
    res.status(500).json({ error: 'Failed to set reminder' });
  }
};

// GET deadlines
const getDeadlines = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Get upcoming assignment deadlines
    const assignmentQuery = `
      SELECT 'assignment' as type, a.id, a.title, a.due_date as deadline, c.title as course_title, 
             CASE WHEN asub.id IS NOT NULL THEN 'submitted' ELSE 'pending' END as status
      FROM assignments a
      JOIN courses c ON a.course_id = c.id
      LEFT JOIN assignment_submissions asub ON a.id = asub.assignment_id AND asub.student_id = $1
      WHERE a.course_id IN (
        SELECT DISTINCT course_id FROM mentor_student_assignments WHERE student_id = $1 AND status = 'active'
      )
      AND a.due_date >= CURRENT_DATE
      UNION ALL
      SELECT 'quiz' as type, q.id, q.title, q.end_date as deadline, c.title as course_title, 
             CASE WHEN qa.id IS NOT NULL THEN 'completed' ELSE 'pending' END as status
      FROM quizzes q
      JOIN courses c ON q.course_id = c.id
      LEFT JOIN quiz_attempts qa ON q.id = qa.quiz_id AND qa.student_id = $1 AND qa.status = 'completed'
      WHERE q.course_id IN (
        SELECT DISTINCT course_id FROM mentor_student_assignments WHERE student_id = $1 AND status = 'active'
      )
      AND q.end_date >= CURRENT_DATE
      ORDER BY deadline ASC
    `;
    
    const result = await pool.query(assignmentQuery, [userId]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching deadlines:', error);
    res.status(500).json({ error: 'Failed to fetch deadlines' });
  }
};

module.exports = {
  getStudentEvents,
  getUpcomingEvents,
  getEventDetail,
  createEvent,
  updateEvent,
  deleteEvent,
  setEventReminder,
  getDeadlines
};
