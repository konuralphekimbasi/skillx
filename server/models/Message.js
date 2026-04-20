// backend/models/Message.js
const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema(
  {
    conversationId : { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
    senderId       : { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text           : { type: String, required: true, trim: true },
  },
  { timestamps: true }   // createdAt used as the message timestamp
);

module.exports = mongoose.model('Message', MessageSchema);
