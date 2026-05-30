const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name         : { type: String,   required: true, trim: true },
    email        : { type: String,   required: true, unique: true, lowercase: true, trim: true },
    passwordHash : { type: String,   required: true },
    skillsTeach  : { type: [String], default: [] },
    skillsLearn  : { type: [String], default: [] },
    rating            : { type: Number,   default: 0 },
    reviewCount       : { type: Number,   default: 0 },
    conversationCount : { type: Number,   default: 0 },
    reviews      : [{
      reviewerName : { type: String, required: true },
      reviewerId   : { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      rating       : { type: Number, required: true, min: 1, max: 5 },
      comment      : { type: String, required: true },
      date         : { type: Date,   default: Date.now },
    }],
    sessions     : { type: Number,   default: 0 },
    bio          : { type: String,   default: '' },
    dept         : { type: String,   default: '' },
    avatarColor  : { type: String,   default: 'purple', enum: ['purple', 'green', 'amber', 'coral'] },
    role         : { type: String,   default: 'student', enum: ['student', 'admin'] },
    status       : { type: String,   default: 'active',  enum: ['active', 'warning', 'flagged', 'deactivated'] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);
