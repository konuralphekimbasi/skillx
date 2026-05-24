const express        = require('express');
const mongoose       = require('mongoose');
const Conversation   = require('../models/Conversation');
const Message        = require('../models/Message');
const User           = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET /api/users/:id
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

// PATCH /api/users/:id/skills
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
      { returnDocument: 'after' }
    ).select('-passwordHash');

    if (!updated) return res.status(404).json({ message: 'User not found.' });
    return res.json(updated);
  } catch (err) {
    console.error('[PATCH /api/users/:id/skills]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

// PATCH /api/users/:id/profile
router.patch('/users/:id/profile', authMiddleware, async (req, res) => {
  try {
    if (req.user.id !== req.params.id) {
      return res.status(403).json({ message: 'Forbidden: you can only edit your own profile.' });
    }

    const { bio, dept, avatarColor } = req.body;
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
      { returnDocument: 'after' }
    ).select('-passwordHash');

    if (!updated) return res.status(404).json({ message: 'User not found.' });
    return res.json(updated);
  } catch (err) {
    console.error('[PATCH /api/users/:id/profile]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/conversations/:userId
router.get('/conversations/:userId', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;
    const convs = await Conversation
      .find({ participants: userId })
      .sort({ lastMessageAt: -1 })
      .lean();

    const peerIdStrings = [...new Set(
      convs
        .map((c) => c.participants.find((p) => String(p) !== String(userId)))
        .filter(Boolean)
        .map(String)
    )];

    const peerDocs = await User.find({ _id: { $in: peerIdStrings } }).select('-passwordHash').lean();
    const peerMap  = Object.fromEntries(peerDocs.map((u) => [String(u._id), u]));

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

// GET /api/messages/:conversationId
router.get('/messages/:conversationId', authMiddleware, async (req, res) => {
  try {
    const msgs = await Message
      .find({ conversationId: req.params.conversationId })
      .sort({ createdAt: 1 })
      .lean();

    const shaped = msgs.map((m) => ({
      id            : m._id,
      from          : m.senderId,
      senderId      : m.senderId,
      text          : m.text,
      type          : m.type ?? 'text',
      meetingDate   : m.meetingDate,
      meetingStatus : m.meetingStatus,
      time          : formatTime(m.createdAt),
    }));

    return res.json(shaped);
  } catch (err) {
    console.error('[GET /api/messages/:conversationId]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/messages
router.post('/messages', authMiddleware, async (req, res) => {
  try {
    let { conversationId, senderId, text, type, meetingDate } = req.body;
    const msgType = type === 'meeting_proposal' ? 'meeting_proposal' : 'text';

    if (msgType === 'text' && !text?.trim()) {
      return res.status(400).json({ message: 'Message text is required.' });
    }
    if (msgType === 'meeting_proposal' && !meetingDate) {
      return res.status(400).json({ message: 'Meeting date is required.' });
    }

    const lastMessagePreview = msgType === 'meeting_proposal' ? '📅 Meeting Proposal' : text.trim();

    let conv;
    if (String(conversationId).startsWith('temp_')) {
      const peerId = String(conversationId).replace('temp_', '');
      // Cast to ObjectId so $all matches stored ObjectId participants
      const toObjId = (id) => mongoose.Types.ObjectId.isValid(id) ? new mongoose.Types.ObjectId(id) : id;
      conv = await Conversation.findOne({ participants: { $all: [toObjId(senderId), toObjId(peerId)] } });
      if (!conv) {
        conv = await Conversation.create({
          participants  : [senderId, peerId],
          lastMessage   : lastMessagePreview,
          lastMessageAt : new Date(),
          unreadBy      : [peerId],
        });
      }
      conversationId = conv._id;
    } else {
      conv = await Conversation.findById(conversationId);
      if (!conv) return res.status(404).json({ message: 'Conversation not found.' });
    }

    const msgData = { conversationId, senderId, text: text?.trim() ?? '', type: msgType };
    if (msgType === 'meeting_proposal') {
      msgData.meetingDate   = new Date(meetingDate);
      msgData.meetingStatus = 'pending';
    }

    const msg    = await Message.create(msgData);
    const others = conv.participants.filter((p) => String(p) !== String(senderId));
    await Conversation.findByIdAndUpdate(conversationId, {
      lastMessage   : lastMessagePreview,
      lastMessageAt : new Date(),
      $addToSet     : { unreadBy: { $each: others } },
    });

    const payload = {
      id            : msg._id,
      conversationId: conv._id,
      from          : senderId,
      senderId,
      text          : msg.text,
      type          : msg.type,
      meetingDate   : msg.meetingDate,
      meetingStatus : msg.meetingStatus,
      time          : formatTime(msg.createdAt),
    };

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

// PATCH /api/messages/:msgId/status
router.patch('/messages/:msgId/status', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'declined'].includes(status)) {
      return res.status(400).json({ message: 'Status must be accepted or declined.' });
    }

    const msg = await Message.findById(req.params.msgId);
    if (!msg) return res.status(404).json({ message: 'Message not found.' });
    if (msg.type !== 'meeting_proposal') {
      return res.status(400).json({ message: 'Not a meeting proposal.' });
    }
    if (String(msg.senderId) === String(req.user.id)) {
      return res.status(403).json({ message: 'You cannot respond to your own proposal.' });
    }

    msg.meetingStatus = status;
    await msg.save();

    const io          = req.app.get('io');
    const onlineUsers = req.app.get('onlineUsers');
    if (io && onlineUsers) {
      const socketId = onlineUsers.get(String(msg.senderId));
      if (socketId) io.to(socketId).emit('meeting-status-updated', {
        msgId          : String(msg._id),
        status,
        conversationId : String(msg.conversationId),
      });
    }

    return res.json({ id: String(msg._id), meetingStatus: status });
  } catch (err) {
    console.error('[PATCH /api/messages/:msgId/status]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

// PATCH /api/conversations/:id/read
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

// DELETE /api/conversations/:id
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
