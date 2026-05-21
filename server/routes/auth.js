// server/routes/auth.js  (updated — role included in token and response)
// Task 1: The JWT payload now carries { id, email, role } so authMiddleware
// and the frontend both have access to the user's role without an extra DB call.

const express = require('express');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const User    = require('../models/User');

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },   // role in payload
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
}

function safeUser(user) {
  return {
    id          : user._id,
    _id         : user._id,
    name        : user.name,
    email       : user.email,
    dept        : user.dept,
    bio         : user.bio,
    teach       : user.skillsTeach,
    learn       : user.skillsLearn,
    skillsTeach : user.skillsTeach,
    skillsLearn : user.skillsLearn,
    rating      : user.rating,
    sessions    : user.sessions,
    avatarColor : user.avatarColor,
    role        : user.role,
    status      : user.status,
    initials    : user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
    color       : user.avatarColor ?? 'purple',
  };
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: 'All fields are required.' });
    if (password.length < 8)
      return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    if (!/\d/.test(password))
      return res.status(400).json({ message: 'Password must contain at least one number.' });

    const domain = process.env.ALLOWED_EMAIL_DOMAIN ?? 'okan.edu.tr';
    if (!email.toLowerCase().endsWith(`@${domain}`))
      return res.status(400).json({ message: `Please use your university email (@${domain}).` });

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing)
      return res.status(409).json({ message: 'An account with this email already exists.' });

    const passwordHash = await bcrypt.hash(password, 10);

    // Task 4: if this is the designated admin email, assign admin role.
    // All other registrations default to 'student' via the schema default.
    const role = email.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase()
      ? 'admin'
      : 'student';

    const newUser = await User.create({ name, email: email.toLowerCase(), passwordHash, role });
    const token   = signToken(newUser);

    return res.status(201).json({ token, user: safeUser(newUser) });
  } catch (err) {
    console.error('[POST /api/auth/register]', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required.' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user)
      return res.status(401).json({ message: 'Invalid email or password.' });

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch)
      return res.status(401).json({ message: 'Invalid email or password.' });

    if (user.status === 'deactivated')
      return res.status(403).json({ message: 'Your account has been deactivated. Please contact an administrator.' });

    const token = signToken(user);
    return res.status(200).json({ token, user: safeUser(user) });
  } catch (err) {
    console.error('[POST /api/auth/login]', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

module.exports = router;
