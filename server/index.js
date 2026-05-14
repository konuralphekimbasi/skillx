const express    = require('express');
const cors       = require('cors');
const mongoose   = require('mongoose');
const dotenv     = require('dotenv');

dotenv.config();
const app = express();

const authMiddleware = require('./middleware/auth');
const authRoutes     = require('./routes/auth');
const messageRoutes  = require('./routes/messages');
const reviewRoutes   = require('./routes/reviews');
const adminRoutes    = require('./routes/admin');

const User  = require('./models/User');
const Skill = require('./models/Skill');

app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('SkillX Database Connected!'))
  .catch((err) => console.error('DB Connection Error:', err.message));

app.get('/', (_req, res) => res.send('SkillX API is running!'));

app.use('/api/auth',   authRoutes);
app.use('/api',        messageRoutes);
app.use('/api',        reviewRoutes);
app.use('/api/admin',  adminRoutes);

// GET /api/users  — public list of all student profiles for search & dashboard
app.get('/api/users', async (req, res) => {
  try {
    const users = await User
      .find({ role: { $ne: 'admin' } }, '-passwordHash')
      .sort({ createdAt: -1 });

    const shaped = users.map((u) => ({
      _id         : u._id,
      id          : String(u._id),
      name        : u.name,
      email       : u.email,
      dept        : u.dept        || '',
      bio         : u.bio         || '',
      teach       : u.skillsTeach ?? [],
      learn       : u.skillsLearn ?? [],
      skillsTeach : u.skillsTeach ?? [],
      skillsLearn : u.skillsLearn ?? [],
      rating      : u.rating      ?? 0,
      sessions    : u.sessions    ?? 0,
      avatarColor : u.avatarColor || 'purple',
      color       : u.avatarColor || 'purple',
      role        : u.role,
      status      : u.status      || 'active',
      initials    : u.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
    }));

    return res.json(shaped);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/skills
app.get('/api/skills', async (req, res) => {
  try {
    const skills = await Skill.find().populate('owner', 'name');
    res.json(skills);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/skills  — requires auth; owner taken from the JWT, not the request body
app.post('/api/skills', authMiddleware, async (req, res) => {
  try {
    const { title, description, category } = req.body;
    const owner = req.user.id;
    const newSkill = new Skill({ title, description, category, owner });
    await newSkill.save();
    res.status(201).json(newSkill);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/skills/:id  — requires auth and ownership
app.delete('/api/skills/:id', authMiddleware, async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) return res.status(404).json({ message: 'Skill not found.' });
    if (String(skill.owner) !== String(req.user.id)) {
      return res.status(403).json({ message: 'You can only delete your own skills.' });
    }
    await Skill.findByIdAndDelete(req.params.id);
    res.json({ message: 'Skill deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
