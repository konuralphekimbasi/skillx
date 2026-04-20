const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authRoutes = require('./routes/auth'); // Yolun başına ./routes/ geldiğine emin ol!
app.use('/api/auth', authRoutes);

// Modeller
const User = require('./models/User');
const Skill = require('./models/Skill');
const Post = require('./models/Post');

dotenv.config();
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI;
mongoose.connect(MONGO_URI)
    .then(() => console.log('🚀 SkillX Database Connected!'))
    .catch((err) => console.error('❌ DB Connection Error:', err.message));

// --- API ROUTES ---

app.get('/', (req, res) => {
    res.send('SkillX API is running!');
});

// Auth: Register
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password, studentId, name } = req.body;
        if (!email.endsWith('@okan.edu.tr')) {
            return res.status(400).json({ message: "Sadece @okan.edu.tr kabul edilir." });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ name, studentId, email, password: hashedPassword });
        await newUser.save();
        res.status(201).json({ message: "User created successfully!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Auth: Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: "User not found!" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Wrong password!" });

        const token = jwt.sign({ id: user._id }, "SKILLX_SECRET_KEY", { expiresIn: '24h' });
        res.json({
            message: "Login successful!",
            token,
            user: { id: user._id, name: user.name, email: user.email }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Skills: Get All
app.get('/api/skills', async (req, res) => {
    try {
        const skills = await Skill.find().populate('owner', 'name');
        res.json(skills);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Skills: Create
app.post('/api/skills', async (req, res) => {
    try {
        const { title, description, category, owner } = req.body;
        if (!owner) return res.status(400).json({ message: "Owner ID is missing!" });

        const newSkill = new Skill({ title, description, category, owner });
        await newSkill.save();
        res.status(201).json(newSkill);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Skills: Delete
app.delete('/api/skills/:id', async (req, res) => {
    try {
        const deletedSkill = await Skill.findByIdAndDelete(req.params.id);
        if (!deletedSkill) return res.status(404).json({ message: "Skill not found." });
        res.json({ message: "Skill deleted." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- SERVER LISTEN ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`💻 Server running on http://localhost:${PORT}`);
});