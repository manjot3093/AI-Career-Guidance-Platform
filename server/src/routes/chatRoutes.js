const express = require('express');
const router = express.Router();
const { listSessions, getSession, sendMessage } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');

router.use(protect);
router.get('/sessions', listSessions);
router.get('/sessions/:id', getSession);
router.post('/message', aiLimiter, sendMessage);

module.exports = router;
