const express        = require('express');
const User           = require('../models/User');
const Conversation   = require('../models/Conversation');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET /api/users/matches
router.get('/users/matches', authMiddleware, async (req, res) => {
  try {
    const me = await User.findById(req.user.id).lean();
    if (!me) return res.status(404).json({ message: 'User not found.' });

    const myTeach = (me.skillsTeach ?? []).map((s) => s.toLowerCase().trim());
    const myLearn = (me.skillsLearn ?? []).map((s) => s.toLowerCase().trim());

    if (myTeach.length === 0 && myLearn.length === 0) return res.json([]);

    const others = await User
      .find({ _id: { $ne: me._id }, role: { $ne: 'admin' }, status: 'active' }, '-passwordHash')
      .lean();

    const scored = others
      .map((u) => {
        const theirTeach = (u.skillsTeach ?? []).map((s) => s.toLowerCase().trim());
        const theirLearn = (u.skillsLearn ?? []).map((s) => s.toLowerCase().trim());
        const matchScore =
          theirTeach.filter((s) => myLearn.includes(s)).length +  // they teach what I want
          myTeach.filter((s) => theirLearn.includes(s)).length;   // I teach what they want
        return { user: u, matchScore };
      })
      .filter((e) => e.matchScore > 0)
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 5);

    const results = await Promise.all(scored.map(async ({ user: u, matchScore }) => {
      const conversationCount = await Conversation.countDocuments({ participants: u._id });
      return {
        id              : String(u._id),
        _id             : u._id,
        name            : u.name,
        dept            : u.dept            || '',
        bio             : u.bio             || '',
        teach           : u.skillsTeach     ?? [],
        learn           : u.skillsLearn     ?? [],
        skillsTeach     : u.skillsTeach     ?? [],
        skillsLearn     : u.skillsLearn     ?? [],
        rating          : u.rating          ?? 0,
        avatarColor     : u.avatarColor     || 'purple',
        color           : u.avatarColor     || 'purple',
        initials        : u.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
        conversationCount,
        matchScore,
      };
    }));

    return res.json(results);
  } catch (err) {
    console.error('[GET /api/users/matches]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
