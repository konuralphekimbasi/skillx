// server/models/User.js  (updated — adds role field)
// Task 1: role field added so the JWT payload and DB document both carry
// the user's role, allowing App.jsx to conditionally show the Admin panel.

const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name         : { type: String,  required: true, trim: true },
    email        : { type: String,  required: true, unique: true, lowercase: true, trim: true },
    passwordHash : { type: String,  required: true },
    skillsTeach  : { type: [String], default: [] },
    skillsLearn  : { type: [String], default: [] },
    rating       : { type: Number,  default: 0 },
    sessions     : { type: Number,  default: 0 },
    bio          : { type: String,  default: '' },
    dept         : { type: String,  default: '' },
    avatarColor  : { type: String,  default: 'purple', enum: ['purple', 'green', 'amber', 'coral'] },
    // Task 1 — role-based access control
    // 'student' is the default for all self-registrations.
    // 'admin' must be assigned manually in MongoDB Atlas or via a seed script.
    role         : { type: String,  default: 'student', enum: ['student', 'admin'] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);
