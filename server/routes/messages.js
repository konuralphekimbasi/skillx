// backend/routes/messages.js
//
// Mount in server.js:
//   const messageRoutes = require('./routes/messages');
//   app.use('/api', messageRoutes);
//
// Provides:
//   GET  /api/conversations/:userId          – list all conversations for a user
//   GET  /api/messages/:conversationId       – get all messages in a conversation
//   POST /api/messages                       – send a message (creates conversation if needed)
//   PATCH /api/conversations/:id/read        – mark conversation as read
//   PATCH /api/users/:id/skills              – update teach/learn skill arrays

const express      = require('express');
const mongoose     = require('mongoose');
const Conversation = require('../models/Conversation');
const Message      = require('../models/Message');
const User         = require('../models/User');
const authMiddleware = require('../middleware/auth');   // your existing JWT middleware

const router = express.Router();

// ─────────────────────────────────────────────────────────────
// GET /api/conversations/:userId
// Returns all conversations the user participates in, sorted
// by most recent message first.
// ─────────────────────────────────────────────────────────────
// authMiddleware'i aradan çıkardık
router.get('/conversations/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const convs = await Conversation
      .find({ participants: userId })
      .sort({ lastMessageAt: -1 })
      .lean();

    // Shape each conversation so the frontend can use it directly
    const shaped = convs.map((c) => {
      const peerId = c.participants.find((p) => String(p) !== String(userId));
      return {
        id          : c._id,
        userId      : peerId,               // the OTHER participant
        lastMessage : c.lastMessage,
        time        : formatTime(c.lastMessageAt),
        unread      : c.unreadBy.some((id) => String(id) === String(userId)),
      };
    });

    return res.json(shaped);
  } catch (err) {
    console.error('[GET /api/conversations/:userId]', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// ─────────────────────────────────────────────────────────────
// GET /api/messages/:conversationId
// Returns all messages in a conversation, oldest first.
// ─────────────────────────────────────────────────────────────
router.get('/messages/:conversationId', authMiddleware, async (req, res) => {
  try {
    const msgs = await Message
      .find({ conversationId: req.params.conversationId })
      .sort({ createdAt: 1 })
      .lean();

    const shaped = msgs.map((m) => ({
      id       : m._id,
      from     : m.senderId,
      senderId : m.senderId,
      text     : m.text,
      time     : formatTime(m.createdAt),
    }));

    return res.json(shaped);
  } catch (err) {
    console.error('[GET /api/messages/:conversationId]', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// ─────────────────────────────────────────────────────────────
// POST /api/messages
// Body: { conversationId, senderId, text }
//   conversationId may start with "temp_" — in that case we create
//   the conversation first, then save the message.
// ─────────────────────────────────────────────────────────────
router.post('/messages', authMiddleware, async (req, res) => {
  try {
    let { conversationId, senderId, text } = req.body;

    if (!text?.trim()) {
      return res.status(400).json({ message: 'Message text is required.' });
    }

    // ── Resolve / create conversation ──
    let conv;
    if (String(conversationId).startsWith('temp_')) {
      // temp_<peerId>  — extract the peer's ID from the temp key
      const peerId = String(conversationId).replace('temp_', '');

      // Re-use existing conversation if one was created in a previous session
      conv = await Conversation.findOne({
        participants: { $all: [senderId, peerId] },
      });

      if (!conv) {
        conv = await Conversation.create({
          participants  : [senderId, peerId],
          lastMessage   : text.trim(),
          lastMessageAt : new Date(),
          unreadBy      : [peerId],
        });
      }
      conversationId = conv._id;
    } else {
      conv = await Conversation.findById(conversationId);
      if (!conv) return res.status(404).json({ message: 'Conversation not found.' });
    }

    // ── Save message ──
    const msg = await Message.create({
      conversationId,
      senderId,
      text: text.trim(),
    });

    // ── Update conversation metadata ──
    const otherParticipants = conv.participants.filter(
      (p) => String(p) !== String(senderId)
    );
    await Conversation.findByIdAndUpdate(conversationId, {
      lastMessage   : text.trim(),
      lastMessageAt : new Date(),
      $addToSet     : { unreadBy: { $each: otherParticipants } },
    });

    return res.status(201).json({
      id             : msg._id,
      conversationId : conv._id,   // real ID — frontend should replace the temp_ key
      from           : senderId,
      senderId,
      text           : msg.text,
      time           : formatTime(msg.createdAt),
    });
  } catch (err) {
    console.error('[POST /api/messages]', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// ─────────────────────────────────────────────────────────────
// PATCH /api/conversations/:id/read
// Removes the current user from the unreadBy array.
// ─────────────────────────────────────────────────────────────
router.patch('/conversations/:id/read', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;   // set by authMiddleware
    await Conversation.findByIdAndUpdate(req.params.id, {
      $pull: { unreadBy: userId },
    });
    return res.json({ ok: true });
  } catch (err) {
    console.error('[PATCH /api/conversations/:id/read]', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// ─────────────────────────────────────────────────────────────
// PATCH /api/users/:id/skills
// Body: { skillsTeach: string[], skillsLearn: string[] }
// Updates the user's skill arrays and returns the updated user.
// ─────────────────────────────────────────────────────────────
router.patch('/users/:id/skills', authMiddleware, async (req, res) => {
  try {
    const { skillsTeach, skillsLearn } = req.body;

    if (!Array.isArray(skillsTeach) || !Array.isArray(skillsLearn)) {
      return res.status(400).json({ message: 'skillsTeach and skillsLearn must be arrays.' });
    }

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { skillsTeach, skillsLearn },
      { new: true, select: '-passwordHash' }  // never return the hash
    );

    if (!updated) return res.status(404).json({ message: 'User not found.' });

    return res.json(updated);
  } catch (err) {
    console.error('[PATCH /api/users/:id/skills]', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// ── Utility ───────────────────────────────────────────────────
function formatTime(date) {
  if (!date) return '';
  const d   = new Date(date);
  const now = new Date();
  const diffMs  = now - d;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1)  return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  return d.toLocaleDateString();
}

module.exports = router;
