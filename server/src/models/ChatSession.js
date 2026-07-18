const mongoose = require('mongoose');

/**
 * ChatSession schema.
 *
 * Design decision — embedding vs referencing:
 * Messages are embedded inside the session document rather than stored in a
 * separate collection. This is a deliberate tradeoff:
 *   + One query loads an entire conversation (no join/populate cost).
 *   + Natural fit for "persistent session" requirement — the whole thread is
 *     one atomic document.
 *   - MongoDB documents cap at 16MB, so extremely long-running sessions could
 *     theoretically hit the limit. In production this is mitigated by:
 *       1. Capping the number of messages sent to the AI provider per request
 *          (see aiService.js) to control both cost and context size.
 *       2. Archiving/rolling sessions after N messages (createNewSession flag)
 *          rather than growing one document indefinitely.
 */
const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
    content: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const chatSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: 'Career Counseling Session',
    },
    messages: [messageSchema],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Most common query: "give me this user's most recently updated sessions"
chatSessionSchema.index({ user: 1, updatedAt: -1 });

module.exports = mongoose.model('ChatSession', chatSessionSchema);
