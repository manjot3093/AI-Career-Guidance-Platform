const asyncHandler = require('express-async-handler');
const ChatSession = require('../models/ChatSession');
const Profile = require('../models/Profile');
const { chatReply } = require('../services/aiService');

const MAX_MESSAGES_PER_SESSION = 60; // safety cap; see ChatSession.js design note

// @desc    List the logged-in user's chat sessions (most recent first)
// @route   GET /api/chat/sessions
// @access  Private
const listSessions = asyncHandler(async (req, res) => {
  const sessions = await ChatSession.find({ user: req.user._id })
    .sort({ updatedAt: -1 })
    .select('title createdAt updatedAt isActive')
    .lean();
  res.json({ success: true, sessions });
});

// @desc    Get a single session with full message history
// @route   GET /api/chat/sessions/:id
// @access  Private
const getSession = asyncHandler(async (req, res) => {
  const session = await ChatSession.findOne({ _id: req.params.id, user: req.user._id });
  if (!session) {
    res.status(404);
    throw new Error('Chat session not found');
  }
  res.json({ success: true, session });
});

// @desc    Send a message; creates a new session if sessionId is omitted
// @route   POST /api/chat/message
// @access  Private
const sendMessage = asyncHandler(async (req, res) => {
  const { sessionId, message } = req.body;
  if (!message || !message.trim()) {
    res.status(400);
    throw new Error('Message content is required');
  }

  let session;
  if (sessionId) {
    session = await ChatSession.findOne({ _id: sessionId, user: req.user._id });
    if (!session) {
      res.status(404);
      throw new Error('Chat session not found');
    }
  } else {
    session = await ChatSession.create({ user: req.user._id, messages: [] });
  }

  if (session.messages.length >= MAX_MESSAGES_PER_SESSION) {
    session.isActive = false;
    await session.save();
    res.status(400);
    throw new Error('This session has reached its message limit — please start a new session');
  }

  session.messages.push({ role: 'user', content: message.trim() });

  // Ground the chatbot in the student's real profile data (skills/interests/background)
  const profile = await Profile.findOne({ user: req.user._id }).lean();
  const profileContext = profile
    ? `Skills: ${profile.skills.map((s) => s.name).join(', ') || 'none'}. Interests: ${
        profile.interests.join(', ') || 'none'
      }. Education: ${profile.academicBackground?.degree || 'n/a'}.`
    : null;

  const history = session.messages.map((m) => ({ role: m.role, content: m.content }));
  const reply = await chatReply(history, profileContext);

  session.messages.push({ role: 'assistant', content: reply });

  // Auto-title new sessions off the first user message
  if (session.messages.length === 2) {
    session.title = message.trim().slice(0, 60);
  }

  await session.save();

  res.json({ success: true, sessionId: session._id, reply, title: session.title });
});

module.exports = { listSessions, getSession, sendMessage };
