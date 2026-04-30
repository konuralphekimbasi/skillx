// server/routes/messages.js
//
// Mounted in index.js as:  app.use('/api', messageRoutes)
//
// Resolved public URLs:
//   GET    /api/users/:id                    – fetch fresh user data on mount
//   PATCH  /api/users/:id/skills             – update skillsTeach / skillsLearn
//   GET    /api/conversations/:userId        – list conversations
//   GET    /api/messages/:conversationId     – fetch messages for a conversation
//   POST   /api/messages                     – send a message
//   PATCH  /api/conversations/:id/read       – mark conversation as read

const express        = require('express');
const Conversation   = require('../models/Conversation');
const Message        = require('../models/Message');
const User           = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/users/:id
// Fetches the latest user document from MongoDB (minus passwordHash).
// Called by App.jsx on bootstrap so stale localStorage is never used.
// ─────────────────────────────────────────────────────────────────────────────
router.get('/users/:id', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    return res.json(user);
  } catch (err) {
    console.error('[GET /api/users/:id]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/users/:id/skills
// Body: { skillsTeach: string[], skillsLearn: string[] }
//
// Security: authMiddleware verifies JWT, then we confirm req.user.id matches
// the :id param so users can only edit their own skills.
// Returns the full updated user object (no passwordHash).
// ─────────────────────────────────────────────────────────────────────────────
router.patch('/users/:id/skills', authMiddleware, async (req, res) => {
  try {
    // Ownership check — only the account owner may update skills
    if (req.user.id !== req.params.id) {
      return res.status(403).json({ message: 'Forbidden: you can only edit your own profile.' });
    }

    const { skillsTeach, skillsLearn } = req.body;

    if (!Array.isArray(skillsTeach) || !Array.isArray(skillsLearn)) {
      return res.status(400).json({ message: 'skillsTeach and skillsLearn must be arrays.' });
    }

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { skillsTeach, skillsLearn } },
      { new: true }                          // return the updated document
    ).select('-passwordHash');

    if (!updated) return res.status(404).json({ message: 'User not found.' });

    return res.json(updated);
  } catch (err) {
    console.error('[PATCH /api/users/:id/skills]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/conversations/:userId
// Returns all conversations the user participates in, newest first.
// Each item is shaped to match what the frontend expects:
//   { id, userId (= peer's _id), lastMessage, time, unread }
// ─────────────────────────────────────────────────────────────────────────────
router.get('/conversations/:userId', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;

    const convs = await Conversation
      .find({ participants: userId })
      .sort({ lastMessageAt: -1 })
      .lean();

    const shaped = convs.map((c) => {
      const peerId = c.participants.find((p) => String(p) !== String(userId));
      return {
        id          : c._id,
        userId      : peerId,
        lastMessage : c.lastMessage,
        time        : formatTime(c.lastMessageAt),
        unread      : c.unreadBy.some((id) => String(id) === String(userId)),
      };
    });

    return res.json(shaped);
  } catch (err) {
    console.error('[GET /api/conversations/:userId]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/messages/:conversationId
// Returns all messages in a conversation, oldest first.
// ─────────────────────────────────────────────────────────────────────────────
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
    return res.status(500).json({ message: 'Server error.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/messages
// Body: { conversationId, senderId, text }
//
// If conversationId starts with "temp_<peerId>", the conversation doesn't
// exist in the DB yet.  We create it here on first message, then return
// the real _id so the frontend can replace the temp key.
// ─────────────────────────────────────────────────────────────────────────────
router.post('/messages', authMiddleware, async (req, res) => {
  try {
    let { conversationId, senderId, text } = req.body;

    if (!text?.trim()) {
      return res.status(400).json({ message: 'Message text is required.' });
    }

    let conv;

    if (String(conversationId).startsWith('temp_')) {
      const peerId = String(conversationId).replace('temp_', '');

      // Reuse an existing conversation if it was created in a previous session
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

    const msg = await Message.create({ conversationId, senderId, text: text.trim() });

    // Mark message as unread for all other participants
    const others = conv.participants.filter((p) => String(p) !== String(senderId));
    await Conversation.findByIdAndUpdate(conversationId, {
      lastMessage   : text.trim(),
      lastMessageAt : new Date(),
      $addToSet     : { unreadBy: { $each: others } },
    });

    return res.status(201).json({
      id             : msg._id,
      conversationId : conv._id,   // real ID — frontend replaces temp_ key with this
      from           : senderId,
      senderId,
      text           : msg.text,
      time           : formatTime(msg.createdAt),
    });
  } catch (err) {
    console.error('[POST /api/messages]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/conversations/:id/read
// Removes the current user from the unreadBy array → clears the badge.
// ─────────────────────────────────────────────────────────────────────────────
router.patch('/conversations/:id/read', authMiddleware, async (req, res) => {
  try {
    await Conversation.findByIdAndUpdate(req.params.id, {
      $pull: { unreadBy: req.user.id },
    });
    return res.json({ ok: true });
  } catch (err) {
    console.error('[PATCH /api/conversations/:id/read]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

// ── Utility ───────────────────────────────────────────────────────────────────
function formatTime(date) {
  if (!date) return '';
  const d       = new Date(date);
  const diffMin = Math.floor((Date.now() - d) / 60000);
  if (diffMin < 1)  return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  return d.toLocaleDateString();
}

module.exports = router;
