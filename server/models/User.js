// backend/models/User.js
// Mongoose schema matching the ERD from the SRS (Appendix B).
// If you already have a User model, merge the fields below into it.

const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name:         { type: String, required: true, trim: true },
    email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    skillsTeach:  { type: [String], default: [] },
    skillsLearn:  { type: [String], default: [] },
    rating:       { type: Number, default: 0 },
    sessions:     { type: Number, default: 0 },
    bio:          { type: String, default: '' },
    dept:         { type: String, default: '' },
    avatarColor:  { type: String, default: 'purple', enum: ['purple', 'green', 'amber', 'coral'] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);
