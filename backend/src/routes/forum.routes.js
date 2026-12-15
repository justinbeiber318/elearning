const express = require('express');
const router = express.Router();
const forumController = require('../controllers/forum.controller');

// Forum thread routes
router.get('/course/:courseId/threads', forumController.getForumThreads);
router.post('/create', forumController.createThread);
router.get('/thread/:threadId', forumController.getThreadDetail);
router.put('/thread/:threadId/close', forumController.closeThread);
router.put('/thread/:threadId/pin', forumController.pinThread);

// Forum reply routes
router.post('/thread/:threadId/reply', forumController.createReply);
router.put('/reply/:replyId', forumController.updateReply);
router.delete('/reply/:replyId', forumController.deleteReply);

// Like routes
router.post('/reply/:replyId/user/:userId/like', forumController.likeReply);

module.exports = router;
