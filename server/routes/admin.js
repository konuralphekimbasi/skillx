// Admin-only routes for user management and moderation.
const express        = require('express');
const User           = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Middleware guard — rejects non-admin requests with 403 before any handler runs.
function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' });
  }
  next();
}

// Returns all users sorted by creation date, shaped for the admin table.
router.get('/users', authMiddleware, adminOnly, async (req, res) => {
  try {
    const users = await User.find({}, '-passwordHash').sort({ createdAt: -1 });
    const shaped = users.map((u) => ({
      id       : String(u._id),
      name     : u.name,
      email    : u.email,
      dept     : u.dept     || '—',
      sessions : u.sessions || 0,
      status   : u.status   || 'active',
      role     : u.role,
      initials : u.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
      color    : u.avatarColor || 'purple',
    }));
    return res.json(shaped);
  } catch (err) {
    console.error('[GET /api/admin/users]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

// Updates a user's moderation status (active / warning / flagged / deactivated).
// Only accepts a validated enum value; rejects unknown statuses with 400.
router.patch('/users/:id/status', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const valid = ['active', 'warning', 'flagged', 'deactivated'];
    if (!valid.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { returnDocument: 'after' }
    ).select('-passwordHash');

    if (!updated) return res.status(404).json({ message: 'User not found.' });
    return res.json({ id: String(updated._id), status: updated.status });
  } catch (err) {
    console.error('[PATCH /api/admin/users/:id/status]', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
