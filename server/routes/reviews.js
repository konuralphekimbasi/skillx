// server/routes/reviews.js
//
// Mounted in index.js as:  app.use('/api', reviewRoutes)
//
// Resolved public URLs:
//   POST /api/reviews              – submit a review, recalculate target's rating
//   GET  /api/reviews/:userId      – fetch all reviews for a user (with reviewer name)

const express        = require('express');
const mongoose       = require('mongoose');
const Review         = require('../models/Review');
const User           = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/reviews
// Body: { reviewerId, targetUserId, rating (1-5), comment }
//
// Rules enforced:
//   • REQ-18: reviewerId !== targetUserId (no self-reviews)
//   • One review per (reviewer, target) pair — enforced by unique index on model
//   • REQ-19: After saving, recalculate the target's average rating and write
//             it back to User.rating via findByIdAndUpdate
// ─────────────────────────────────────────────────────────────────────────────
router.post('/reviews', authMiddleware, async (req, res) => {
  try {
    const { reviewerId, targetUserId, rating, comment } = req.body;

    // Basic validation
    if (!reviewerId || !targetUserId || !rating || !comment?.trim()) {
      return res.status(400).json({ message: 'reviewerId, targetUserId, rating, and comment are required.' });
    }
    if (!Number.isInteger(Number(rating)) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'rating must be an integer between 1 and 5.' });
    }

    // REQ-18: Block self-reviews
    if (String(reviewerId) === String(targetUserId)) {
      return res.status(403).json({ message: 'You cannot review yourself.' });
    }

    // Verify the target user exists
    const targetUser = await User.findById(targetUserId);
    if (!targetUser) return res.status(404).json({ message: 'Target user not found.' });

    // Save the review — the unique index will throw 11000 on duplicate
    let review;
    try {
      review = await Review.create({
        reviewerId   : reviewerId,
        targetUserId : targetUserId,
        rating       : Number(rating),
        comment      : comment.trim(),
      });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({ message: 'You have already reviewed this user.' });
      }
      throw err;
    }

    // Push new review into User.reviews — store reviewerId so GET can expose it for duplicate detection
    const reviewer = await User.findById(reviewerId).select('name').lean();
    await User.findByIdAndUpdate(targetUserId, {
      $push: { reviews: {
        reviewerName : reviewer?.name ?? 'A peer',
        reviewerId   : new mongoose.Types.ObjectId(String(reviewerId)),
        rating       : Number(rating),
        comment      : comment.trim(),
        date         : new Date(),
      }},
    });

    // REQ-19: Recalculate average rating; also sync reviewCount to actual Review collection size
    const allReviews = await Review.find({ targetUserId });
    const average    = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    const rounded    = Math.round(average * 10) / 10;

    // BR-3: Auto-flag users whose average drops below 2.0 after ≥5 reviews
    const updatePayload = { rating: rounded, reviewCount: allReviews.length };
    if (rounded < 2.0 && allReviews.length >= 5) {
      updatePayload.status = 'flagged';
    }
    await User.findByIdAndUpdate(targetUserId, updatePayload);

    return res.status(201).json({
      review        : review,
      updatedRating : rounded,
    });
  } catch (err) {
    console.error('[POST /api/reviews]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/reviews/:userId
// Returns all reviews for a target user, newest first.
// Populates reviewerName so the frontend can display it without a second call.
// ─────────────────────────────────────────────────────────────────────────────
router.get('/reviews/:userId', authMiddleware, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.userId)) {
      return res.json([]);
    }

    // Real submitted reviews — authoritative source, includes reviewerId for duplicate detection
    const realDocs   = await Review
      .find({ targetUserId: req.params.userId })
      .sort({ createdAt: -1 })
      .populate('reviewerId', 'name')
      .lean();

    const realShaped = realDocs.map((r) => ({
      _id        : r._id,
      reviewerId : r.reviewerId?._id ?? r.reviewerId,
      from       : r.reviewerId?.name ?? 'A peer',
      rating     : r.rating,
      comment    : r.comment,
      createdAt  : r.createdAt,
    }));

    // Seeded/embedded reviews — supplement only; skip any whose reviewer already has a real entry
    const targetUser = await User.findById(req.params.userId).lean();
    const realNames  = new Set(realShaped.map((r) => (r.from ?? '').toLowerCase()));
    const seedShaped = (targetUser?.reviews ?? [])
      .filter((r) => !r.reviewerId && !realNames.has((r.reviewerName ?? '').toLowerCase()))
      .reverse()
      .map((r) => ({
        _id      : r._id,
        from     : r.reviewerName,
        rating   : r.rating,
        comment  : r.comment,
        createdAt: r.date,
      }));

    const combined = [...realShaped, ...seedShaped]
      .sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0));

    return res.json(combined);
  } catch (err) {
    console.error('[GET /api/reviews/:userId]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
