// server/routes/messages.js  (updated — adds PATCH /api/users/:id/profile)
//
// Mounted in index.js as:  app.use('/api', messageRoutes)
//
// All resolved public URLs:
//   GET    /api/users/:id                    – fetch fresh user data
//   PATCH  /api/users/:id/skills             – update skillsTeach / skillsLearn
//   PATCH  /api/users/:id/profile            – update bio + dept  [NEW — Task 2]
//   GET    /api/conversations/:userId        – list conversations
//   GET    /api/messages/:conversationId     – fetch messages
//   POST   /api/messages                     – send a message
//   PATCH  /api/conversations/:id/read       – mark as read

const express        = require('express');
const mongoose       = require('mongoose');
const Conversation   = require('../models/Conversation');
const Message        = require('../models/Message');
const User           = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/users/:id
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
// ─────────────────────────────────────────────────────────────────────────────
router.patch('/users/:id/skills', authMiddleware, async (req, res) => {
  try {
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
      { new: true }
    ).select('-passwordHash');

    if (!updated) return res.status(404).json({ message: 'User not found.' });
    return res.json(updated);
  } catch (err) {
    console.error('[PATCH /api/users/:id/skills]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/users/:id/profile                              [NEW — Task 2]
// Body: { bio?: string, dept?: string }
//
// Allows users to update their bio and department.
// Ownership check: only the account owner can update their own profile.
// Strips unknown fields — only bio and dept are accepted.
// ─────────────────────────────────────────────────────────────────────────────
router.patch('/users/:id/profile', authMiddleware, async (req, res) => {
  try {
    // Ownership check
    if (req.user.id !== req.params.id) {
      return res.status(403).json({ message: 'Forbidden: you can only edit your own profile.' });
    }

    const { bio, dept, avatarColor } = req.body;

    // Build the update object with only provided fields
    const VALID_COLORS = ['purple', 'green', 'amber', 'coral'];
    const updateFields = {};
    if (bio         !== undefined) updateFields.bio         = String(bio).trim();
    if (dept        !== undefined) updateFields.dept        = String(dept).trim();
    if (avatarColor !== undefined && VALID_COLORS.includes(avatarColor))
      updateFields.avatarColor = avatarColor;

    if (Object.keys(updateFields).length === 0) {
      return res.status(400).json({ message: 'Provide at least one of: bio, dept, avatarColor.' });
    }

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true }
    ).select('-passwordHash');

    if (!updated) return res.status(404).json({ message: 'User not found.' });
    return res.json(updated);
  } catch (err) {
    console.error('[PATCH /api/users/:id/profile]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/conversations/:userId
// ─────────────────────────────────────────────────────────────────────────────
router.get('/conversations/:userId', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;
    const convs = await Conversation
      .find({ participants: userId })
      .sort({ lastMessageAt: -1 })
      .lean();

    // Collect unique peer IDs so we can fetch them in one query
    const peerIdStrings = [...new Set(
      convs
        .map((c) => c.participants.find((p) => String(p) !== String(userId)))
        .filter(Boolean)
        .map(String)
    )];

    const peerDocs  = await User.find({ _id: { $in: peerIdStrings } }).select('-passwordHash').lean();
    const peerMap   = Object.fromEntries(peerDocs.map((u) => [String(u._id), u]));

    const shaped = convs.map((c) => {
      const peerObjId = c.participants.find((p) => String(p) !== String(userId));
      const peerIdStr = String(peerObjId);
      const peerUser  = peerMap[peerIdStr] ?? null;
      return {
        id          : String(c._id),
        userId      : peerIdStr,
        peerUser,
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
      // Cast to ObjectId so the $all query matches Mongoose-stored ObjectId participants
      const toObjId = (id) => mongoose.Types.ObjectId.isValid(id) ? new mongoose.Types.ObjectId(id) : id;
      const sId = toObjId(senderId);
      const pId = toObjId(peerId);
      conv = await Conversation.findOne({ participants: { $all: [sId, pId] } });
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

    const msg    = await Message.create({ conversationId, senderId, text: text.trim() });
    const others = conv.participants.filter((p) => String(p) !== String(senderId));
    await Conversation.findByIdAndUpdate(conversationId, {
      lastMessage   : text.trim(),
      lastMessageAt : new Date(),
      $addToSet     : { unreadBy: { $each: others } },
    });

    const payload = {
      id             : msg._id,
      conversationId : conv._id,
      from           : senderId,
      senderId,
      text           : msg.text,
      time           : formatTime(msg.createdAt),
    };

    // REQ-11: Push new-message to all other participants via Socket.io
    const io          = req.app.get('io');
    const onlineUsers = req.app.get('onlineUsers');
    if (io && onlineUsers) {
      others.forEach((peerId) => {
        const socketId = onlineUsers.get(String(peerId));
        if (socketId) io.to(socketId).emit('new-message', payload);
      });
    }

    return res.status(201).json(payload);
  } catch (err) {
    console.error('[POST /api/messages]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/conversations/:id/read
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

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/conversations/:id
// ─────────────────────────────────────────────────────────────────────────────
router.delete('/conversations/:id', authMiddleware, async (req, res) => {
  try {
    const conv = await Conversation.findById(req.params.id);
    if (!conv) return res.status(404).json({ message: 'Conversation not found.' });

    const isParticipant = conv.participants.some((p) => String(p) === String(req.user.id));
    if (!isParticipant) return res.status(403).json({ message: 'Forbidden.' });

    await Message.deleteMany({ conversationId: req.params.id });
    await Conversation.findByIdAndDelete(req.params.id);

    const io          = req.app.get('io');
    const onlineUsers = req.app.get('onlineUsers');
    if (io && onlineUsers) {
      conv.participants
        .filter((p) => String(p) !== String(req.user.id))
        .forEach((peerId) => {
          const socketId = onlineUsers.get(String(peerId));
          if (socketId) io.to(socketId).emit('conversation-deleted', { conversationId: req.params.id });
        });
    }

    return res.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/conversations/:id]', err);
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
