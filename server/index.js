const express    = require('express');
const cors       = require('cors');
const mongoose   = require('mongoose');
const dotenv     = require('dotenv');

dotenv.config();
const app = express();

// ── Route files ────────────────────────────────────────────────────────────
const authRoutes    = require('./routes/auth');
const messageRoutes = require('./routes/messages');

// ── Models ─────────────────────────────────────────────────────────────────
const User  = require('./models/User');
const Skill = require('./models/Skill');

// ── Global middleware ───────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Database ────────────────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('🚀 SkillX Database Connected!'))
  .catch((err) => console.error('❌ DB Connection Error:', err.message));

// ── Routes ──────────────────────────────────────────────────────────────────

app.get('/', (_req, res) => res.send('SkillX API is running!'));

// Auth  →  /api/auth/register  &  /api/auth/login
app.use('/api/auth', authRoutes);

// FIX: was '/api/messages' — that forced every path in messages.js
// to be prefixed with /api/messages, making them unreachable.
// Changed to '/api' so the paths inside messages.js resolve correctly:
//   router.get('/users/:id')               → GET  /api/users/:id
//   router.get('/conversations/:userId')   → GET  /api/conversations/:userId
//   router.get('/messages/:convId')        → GET  /api/messages/:convId
//   router.post('/messages')               → POST /api/messages
//   router.patch('/conversations/:id/read')→ PATCH /api/conversations/:id/read
//   router.patch('/users/:id/skills')      → PATCH /api/users/:id/skills
app.use('/api', messageRoutes);

// Skills (kept inline — no change needed)
app.get('/api/skills', async (req, res) => {
  try {
    const skills = await Skill.find().populate('owner', 'name');
    res.json(skills);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/skills', async (req, res) => {
  try {
    const { title, description, category, owner } = req.body;
    if (!owner) return res.status(400).json({ message: 'Owner ID is missing!' });
    const newSkill = new Skill({ title, description, category, owner });
    await newSkill.save();
    res.status(201).json(newSkill);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/skills/:id', async (req, res) => {
  try {
    const deleted = await Skill.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Skill not found.' });
    res.json({ message: 'Skill deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Listen ───────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`💻 Server running on http://localhost:${PORT}`));
