// backend/routes/auth.js
// Drop this file into your Express project and mount it in server.js:
//
//   const authRoutes = require('./routes/auth');
//   app.use('/api/auth', authRoutes);
//
// Dependencies (already in a typical MERN setup):
//   npm install express mongoose bcryptjs jsonwebtoken

const express = require('express');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const User    = require('../models/User'); // see User model below

const router = express.Router();

// ─────────────────────────────────────────────
// Helper: sign a JWT for a given user document
// ─────────────────────────────────────────────
function signToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET,          // set this in your .env file
    { expiresIn: '24h' }
  );
}

// ─────────────────────────────────────────────
// POST /api/auth/register
// Body: { name, email, password }
// ─────────────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Basic field validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    }

    // Duplicate email check
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    // Hash password (salt rounds = 10, matching SRS REQ-3)
    const passwordHash = await bcrypt.hash(password, 10);

    // Persist new user
    const newUser = await User.create({
      name,
      email:        email.toLowerCase(),
      passwordHash,
      skillsTeach:  [],
      skillsLearn:  [],
      rating:       0,
      sessions:     0,
    });

    // Return token + safe user object (never return passwordHash)
    const token = signToken(newUser);
    return res.status(201).json({
      token,
      user: {
        id:       newUser._id,
        name:     newUser.name,
        email:    newUser.email,
        teach:    newUser.skillsTeach,
        learn:    newUser.skillsLearn,
        rating:   newUser.rating,
        sessions: newUser.sessions,
        initials: name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
        color:    'purple',   // default avatar color
      },
    });
  } catch (err) {
    console.error('[POST /api/auth/register]', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// ─────────────────────────────────────────────
// POST /api/auth/login
// Body: { email, password }
// ─────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Use a generic message to avoid user enumeration
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user);
    return res.status(200).json({
      token,
      user: {
        id:       user._id,
        name:     user.name,
        email:    user.email,
        teach:    user.skillsTeach,
        learn:    user.skillsLearn,
        rating:   user.rating,
        sessions: user.sessions,
        initials: user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
        color:    user.avatarColor ?? 'purple',
      },
    });
  } catch (err) {
    console.error('[POST /api/auth/login]', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

module.exports = router;
