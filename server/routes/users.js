// Smart match algorithm and dev seed utilities.
const express        = require('express');
const bcrypt         = require('bcryptjs');
const User           = require('../models/User');
const Conversation   = require('../models/Conversation');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Scores every active peer by bidirectional skill overlap: (theirTeach ∩ myLearn) + (myTeach ∩ theirLearn).
// Returns the top 5 results sorted by matchScore descending.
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

// Upserts 4 representative mock users by email. Profile fields are always refreshed;
// reviews are only written on first seed (guarded by $exists) so real reviews are never overwritten.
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
      rating            : 4.8,
      reviewCount       : 12,
      conversationCount : 8,
      reviews     : [
        { reviewerName: 'Ceren Yıldız',  rating: 5, comment: 'Asel explained React component patterns better than any tutorial I\'ve found. Incredibly patient — our Piano-for-React exchange was the best trade I\'ve made on this platform!', date: new Date('2026-05-02') },
        { reviewerName: 'Emre Kaya',     rating: 5, comment: 'Hands-down the best Algorithms tutor on campus. She walked me through dynamic programming step-by-step and I finally cracked it. Highly recommend.', date: new Date('2026-04-18') },
        { reviewerName: 'Fatma Güneş',   rating: 5, comment: 'Traded French lessons for Python help and honestly it was the best decision. Asel has a genuine talent for making tough concepts feel approachable.', date: new Date('2026-04-05') },
      ],
    },
    {
      name        : 'Ceren Yıldız',
      email       : 'ceren.y@okan.edu.tr',
      dept        : 'Music',
      avatarColor : 'amber',
      bio         : 'Classical pianist and music theory nerd. I can teach piano and harmony in exchange for tech skills.',
      skillsTeach : ['Piano', 'Music Theory', 'Guitar'],
      skillsLearn : ['Python', 'Web Design', 'Photoshop'],
      rating            : 5.0,
      reviewCount       : 20,
      conversationCount : 9,
      reviews     : [
        { reviewerName: 'Asel Nur',      rating: 5, comment: 'Ceren is an extraordinary Piano teacher. Within three sessions I was already playing simple pieces. Her patience and structured approach are remarkable.', date: new Date('2026-05-08') },
        { reviewerName: 'Emre Kaya',     rating: 5, comment: 'Traded Node.js lessons for Guitar — absolutely worth it. Ceren breaks down music theory in a way that finally makes sense to a non-musician like me.', date: new Date('2026-04-25') },
        { reviewerName: 'Birkan Öztürk', rating: 5, comment: 'Best skill exchange I\'ve had so far. Ceren taught me the basics of Music Theory and I\'m already writing my own simple melodies.', date: new Date('2026-04-12') },
      ],
    },
    {
      name        : 'Emre Kaya',
      email       : 'emre.k@okan.edu.tr',
      dept        : 'Computer Engineering',
      avatarColor : 'purple',
      bio         : 'Full-stack dev and language enthusiast. Fluent in Turkish, English, German — looking to learn music.',
      skillsTeach : ['JavaScript', 'Node.js', 'MongoDB'],
      skillsLearn : ['Guitar', 'Piano', 'German Lit.'],
      rating            : 4.7,
      reviewCount       : 15,
      conversationCount : 7,
      reviews     : [
        { reviewerName: 'Asel Nur',      rating: 5, comment: 'Emre is an exceptional Node.js mentor. He guided me through building my first REST API from scratch — clear, methodical, and genuinely enthusiastic about teaching.', date: new Date('2026-05-12') },
        { reviewerName: 'Ceren Yıldız',  rating: 5, comment: 'Trading Piano lessons for JavaScript was my best idea this semester. Emre is incredibly knowledgeable and always patient with my follow-up questions.', date: new Date('2026-04-28') },
        { reviewerName: 'Fatma Güneş',   rating: 4, comment: 'Emre helped me understand MongoDB for a university project. Explained the concepts well and shared loads of useful resources. Highly recommend!', date: new Date('2026-04-10') },
      ],
    },
    {
      name        : 'Fatma Güneş',
      email       : 'fatma.g@okan.edu.tr',
      dept        : 'Languages',
      avatarColor : 'green',
      bio         : 'Linguistics student and polyglot. I speak 4 languages and love helping others learn new ones.',
      skillsTeach : ['French', 'German', 'Turkish Grammar'],
      skillsLearn : ['Python', 'Web Design', 'Excel'],
      rating            : 4.9,
      reviewCount       : 18,
      conversationCount : 6,
      reviews     : [
        { reviewerName: 'Ceren Yıldız',  rating: 5, comment: 'Fatma is an incredible language teacher. My French pronunciation improved dramatically after just four sessions. She is endlessly patient and encouraging.', date: new Date('2026-05-15') },
        { reviewerName: 'Asel Nur',      rating: 5, comment: 'I traded Python lessons for German and it was one of the best experiences on this platform. Fatma tailors every lesson to your level and learning style.', date: new Date('2026-04-30') },
        { reviewerName: 'Emre Kaya',     rating: 5, comment: 'Fatma helped me understand Turkish grammar nuances that had confused me for years. Her structured approach and passion for languages is truly inspiring.', date: new Date('2026-04-16') },
      ],
    },
  ];

  try {
    const dummyHash = await bcrypt.hash('SeedUser!1', 10);
    const results   = [];

    for (const u of mockUsers) {
      // Profile fields are always refreshed; reviews are NOT in $set — handled below.
      const doc = await User.findOneAndUpdate(
        { email: u.email },
        {
          $set        : { name: u.name, dept: u.dept, bio: u.bio, avatarColor: u.avatarColor, skillsTeach: u.skillsTeach, skillsLearn: u.skillsLearn, rating: u.rating, reviewCount: u.reviewCount, conversationCount: u.conversationCount, role: 'student', status: 'active' },
          $setOnInsert: { passwordHash: dummyHash },
        },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
      );

      // Only write seed reviews when the array is completely empty (first seed).
      // $exists: false on the first element means the array is missing or has length 0.
      // This guarantees real user-submitted reviews are never overwritten on re-seed.
      await User.updateOne(
        { email: u.email, 'reviews.0': { $exists: false } },
        { $set: { reviews: u.reviews } }
      );

      results.push({ email: u.email, id: String(doc._id) });
    }

    return res.json({ seeded: results.length, users: results });
  } catch (err) {
    console.error('[GET /api/users/seed-mocks]', err);
    return res.status(500).json({ message: 'Seed failed.', error: err.message });
  }
});

// One-time migration: initialises the reviews field to [] for any user document that predates the schema change.
// Uses $exists so it never touches users who already have review data.
router.get('/users/init-reviews', async (req, res) => {
  try {
    const result = await User.updateMany(
      { reviews: { $exists: false } },
      { $set: { reviews: [] } }
    );
    return res.json({ matched: result.matchedCount, modified: result.modifiedCount });
  } catch (err) {
    console.error('[GET /api/users/init-reviews]', err);
    return res.status(500).json({ message: 'Migration failed.', error: err.message });
  }
});

module.exports = router;
