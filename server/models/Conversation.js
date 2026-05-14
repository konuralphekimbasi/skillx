// backend/models/Conversation.js
const mongoose = require('mongoose');

const ConversationSchema = new mongoose.Schema(
  {
    // The two participants.  Always store as a sorted pair so findOne works both ways.
    participants  : [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
    lastMessage   : { type: String, default: '' },
    lastMessageAt : { type: Date,   default: Date.now },
    // Track which participants have unread messages
    unreadBy      : [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

// Unique index — one conversation per pair of users
ConversationSchema.index({ participants: 1 });

module.exports = mongoose.model('Conversation', ConversationSchema);
