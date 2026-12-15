const pool = require('../config/db');

// GET forum threads for a course
const getForumThreads = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { category, limit = 20, offset = 0 } = req.query;

    let query = `
      SELECT ft.*, u.full_name as author_name, u.email as author_email
      FROM forum_threads ft
      JOIN users u ON ft.created_by = u.id
      WHERE ft.course_id = $1
    `;
    
    const params = [courseId];
    
    if (category) {
      query += ` AND ft.category = $2`;
      params.push(category);
    }
    
    query += ` ORDER BY ft.is_pinned DESC, ft.last_reply_at DESC, ft.created_at DESC
              LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    
    params.push(limit, offset);
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching forum threads:', error);
    res.status(500).json({ error: 'Failed to fetch forum threads' });
  }
};

// GET single thread with replies
const getThreadDetail = async (req, res) => {
  try {
    const { threadId } = req.params;
    
    // Get thread
    const threadQuery = `
      SELECT ft.*, u.full_name as author_name, u.email as author_email
      FROM forum_threads ft
      JOIN users u ON ft.created_by = u.id
      WHERE ft.id = $1
    `;
    
    const threadResult = await pool.query(threadQuery, [threadId]);
    
    if (threadResult.rows.length === 0) {
      return res.status(404).json({ error: 'Thread not found' });
    }
    
    // Increment views
    const updateViewsQuery = `UPDATE forum_threads SET views = views + 1 WHERE id = $1`;
    await pool.query(updateViewsQuery, [threadId]);
    
    // Get replies
    const repliesQuery = `
      SELECT fr.*, u.full_name as author_name, u.email as author_email
      FROM forum_replies fr
      JOIN users u ON fr.created_by = u.id
      WHERE fr.thread_id = $1 AND fr.parent_reply_id IS NULL
      ORDER BY fr.created_at ASC
    `;
    
    const repliesResult = await pool.query(repliesQuery, [threadId]);
    
    // Get nested replies for each top-level reply
    for (const reply of repliesResult.rows) {
      const nestedQuery = `
        SELECT fr.*, u.full_name as author_name, u.email as author_email
        FROM forum_replies fr
        JOIN users u ON fr.created_by = u.id
        WHERE fr.parent_reply_id = $1
        ORDER BY fr.created_at ASC
      `;
      
      const nestedResult = await pool.query(nestedQuery, [reply.id]);
      reply.nested_replies = nestedResult.rows;
    }
    
    res.json({
      thread: threadResult.rows[0],
      replies: repliesResult.rows
    });
  } catch (error) {
    console.error('Error fetching thread detail:', error);
    res.status(500).json({ error: 'Failed to fetch thread' });
  }
};

// CREATE forum thread
const createThread = async (req, res) => {
  try {
    const { courseId, title, description, category, createdById } = req.body;
    
    const query = `
      INSERT INTO forum_threads (course_id, created_by, title, description, category)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    
    const result = await pool.query(query, [courseId, createdById, title, description, category]);
    res.status(201).json({ message: 'Thread created', thread: result.rows[0] });
  } catch (error) {
    console.error('Error creating thread:', error);
    res.status(500).json({ error: 'Failed to create thread' });
  }
};

// CREATE forum reply
const createReply = async (req, res) => {
  try {
    const { threadId } = req.params;
    const { content, createdById, parentReplyId } = req.body;
    
    // Insert reply
    const query = `
      INSERT INTO forum_replies (thread_id, created_by, content, parent_reply_id)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    
    const result = await pool.query(query, [threadId, createdById, content, parentReplyId || null]);
    
    // Update thread's replies_count and last_reply_at
    const updateThreadQuery = `
      UPDATE forum_threads 
      SET replies_count = replies_count + 1, last_reply_at = CURRENT_TIMESTAMP
      WHERE id = $1
    `;
    
    await pool.query(updateThreadQuery, [threadId]);
    
    res.status(201).json({ message: 'Reply created', reply: result.rows[0] });
  } catch (error) {
    console.error('Error creating reply:', error);
    res.status(500).json({ error: 'Failed to create reply' });
  }
};

// UPDATE forum reply
const updateReply = async (req, res) => {
  try {
    const { replyId } = req.params;
    const { content } = req.body;
    
    const query = `
      UPDATE forum_replies 
      SET content = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;
    
    const result = await pool.query(query, [content, replyId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Reply not found' });
    }
    
    res.json({ message: 'Reply updated', reply: result.rows[0] });
  } catch (error) {
    console.error('Error updating reply:', error);
    res.status(500).json({ error: 'Failed to update reply' });
  }
};

// DELETE forum reply
const deleteReply = async (req, res) => {
  try {
    const { replyId } = req.params;
    
    // Get reply to find parent thread
    const getQuery = `SELECT thread_id FROM forum_replies WHERE id = $1`;
    const getResult = await pool.query(getQuery, [replyId]);
    
    if (getResult.rows.length === 0) {
      return res.status(404).json({ error: 'Reply not found' });
    }
    
    const threadId = getResult.rows[0].thread_id;
    
    // Delete reply
    const deleteQuery = `DELETE FROM forum_replies WHERE id = $1`;
    await pool.query(deleteQuery, [replyId]);
    
    // Update thread's replies_count
    const updateQuery = `
      UPDATE forum_threads 
      SET replies_count = replies_count - 1
      WHERE id = $1
    `;
    await pool.query(updateQuery, [threadId]);
    
    res.json({ message: 'Reply deleted' });
  } catch (error) {
    console.error('Error deleting reply:', error);
    res.status(500).json({ error: 'Failed to delete reply' });
  }
};

// LIKE forum reply
const likeReply = async (req, res) => {
  try {
    const { replyId, userId } = req.params;
    
    // Check if already liked
    const checkQuery = `SELECT id FROM forum_reply_likes WHERE reply_id = $1 AND user_id = $2`;
    const checkResult = await pool.query(checkQuery, [replyId, userId]);
    
    if (checkResult.rows.length > 0) {
      // Unlike
      const unlikeQuery = `DELETE FROM forum_reply_likes WHERE reply_id = $1 AND user_id = $2`;
      await pool.query(unlikeQuery, [replyId, userId]);
      
      const updateQuery = `UPDATE forum_replies SET likes_count = likes_count - 1 WHERE id = $1`;
      await pool.query(updateQuery, [replyId]);
      
      res.json({ message: 'Reply unliked', liked: false });
    } else {
      // Like
      const likeQuery = `INSERT INTO forum_reply_likes (reply_id, user_id) VALUES ($1, $2)`;
      await pool.query(likeQuery, [replyId, userId]);
      
      const updateQuery = `UPDATE forum_replies SET likes_count = likes_count + 1 WHERE id = $1`;
      await pool.query(updateQuery, [replyId]);
      
      res.json({ message: 'Reply liked', liked: true });
    }
  } catch (error) {
    console.error('Error liking reply:', error);
    res.status(500).json({ error: 'Failed to like reply' });
  }
};

// CLOSE forum thread
const closeThread = async (req, res) => {
  try {
    const { threadId } = req.params;
    
    const query = `
      UPDATE forum_threads 
      SET is_closed = TRUE
      WHERE id = $1
      RETURNING *
    `;
    
    const result = await pool.query(query, [threadId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Thread not found' });
    }
    
    res.json({ message: 'Thread closed', thread: result.rows[0] });
  } catch (error) {
    console.error('Error closing thread:', error);
    res.status(500).json({ error: 'Failed to close thread' });
  }
};

// PIN forum thread
const pinThread = async (req, res) => {
  try {
    const { threadId } = req.params;
    const { isPinned } = req.body;
    
    const query = `
      UPDATE forum_threads 
      SET is_pinned = $1
      WHERE id = $2
      RETURNING *
    `;
    
    const result = await pool.query(query, [isPinned, threadId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Thread not found' });
    }
    
    res.json({ message: 'Thread pinning updated', thread: result.rows[0] });
  } catch (error) {
    console.error('Error pinning thread:', error);
    res.status(500).json({ error: 'Failed to pin thread' });
  }
};

module.exports = {
  getForumThreads,
  getThreadDetail,
  createThread,
  createReply,
  updateReply,
  deleteReply,
  likeReply,
  closeThread,
  pinThread
};
