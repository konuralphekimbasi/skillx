const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema(
  {
    conversationId : { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
    senderId       : { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text           : { type: String, trim: true, default: '' },
    type           : { type: String, enum: ['text', 'meeting_proposal'], default: 'text' },
    meetingDate    : { type: Date },
    meetingStatus  : { type: String, enum: ['pending', 'accepted', 'declined'] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Message', MessageSchema);
