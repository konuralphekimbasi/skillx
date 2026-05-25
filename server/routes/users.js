const express        = require('express');
const bcrypt         = require('bcryptjs');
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

// GET /api/users/seed-mocks  — one-time dev seed, remove after use
router.get('/users/seed-mocks', async (req, res) => {
  const mockUsers = [
    {
      name        : 'Asel Nur',
      email       : 'asel.n@okan.edu.tr',
      dept        : 'Computer Engineering',
      avatarColor : 'purple',
      bio         : 'CS student passionate about algorithms and music. Happy to trade coding skills for language lessons!',
      skillsTeach : ['Python', 'Algorithms', 'React'],
      skillsLearn : ['Spanish', 'Guitar', 'Photography'],
      rating      : 4.8,
      reviewCount : 12,
    },
    {
      name        : 'Ceren Yıldız',
      email       : 'ceren.y@okan.edu.tr',
      dept        : 'Music',
      avatarColor : 'amber',
      bio         : 'Classical pianist and music theory nerd. I can teach piano and harmony in exchange for tech skills.',
      skillsTeach : ['Piano', 'Music Theory', 'Guitar'],
      skillsLearn : ['Python', 'Web Design', 'Photoshop'],
      rating      : 5.0,
      reviewCount : 20,
    },
    {
      name        : 'Emre Kaya',
      email       : 'emre.k@okan.edu.tr',
      dept        : 'Computer Engineering',
      avatarColor : 'purple',
      bio         : 'Full-stack dev and language enthusiast. Fluent in Turkish, English, German — looking to learn music.',
      skillsTeach : ['JavaScript', 'Node.js', 'MongoDB'],
      skillsLearn : ['Guitar', 'Piano', 'German Lit.'],
      rating      : 4.7,
      reviewCount : 15,
    },
    {
      name        : 'Fatma Güneş',
      email       : 'fatma.g@okan.edu.tr',
      dept        : 'Languages',
      avatarColor : 'green',
      bio         : 'Linguistics student and polyglot. I speak 4 languages and love helping others learn new ones.',
      skillsTeach : ['French', 'German', 'Turkish Grammar'],
      skillsLearn : ['Python', 'Web Design', 'Excel'],
      rating      : 4.9,
      reviewCount : 18,
    },
  ];

  try {
    const dummyHash = await bcrypt.hash('SeedUser!1', 10);
    const results   = [];

    for (const u of mockUsers) {
      const doc = await User.findOneAndUpdate(
        { email: u.email },
        {
          $set        : { name: u.name, dept: u.dept, bio: u.bio, avatarColor: u.avatarColor, skillsTeach: u.skillsTeach, skillsLearn: u.skillsLearn, rating: u.rating, reviewCount: u.reviewCount, role: 'student', status: 'active' },
          $setOnInsert: { passwordHash: dummyHash },
        },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
      );
      results.push({ email: u.email, id: String(doc._id) });
    }

    return res.json({ seeded: results.length, users: results });
  } catch (err) {
    console.error('[GET /api/users/seed-mocks]', err);
    return res.status(500).json({ message: 'Seed failed.', error: err.message });
  }
});

module.exports = router;
