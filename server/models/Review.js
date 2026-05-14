// server/models/Review.js
const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema(
  {
    reviewerId   : { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetUserId : { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating       : { type: Number, required: true, min: 1, max: 5 },
    comment      : { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

// One review per (reviewer, target) pair — enforces REQ-18 (no duplicate reviews)
ReviewSchema.index({ reviewerId: 1, targetUserId: 1 }, { unique: true });

module.exports = mongoose.model('Review', ReviewSchema);
