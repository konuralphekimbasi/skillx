const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// 1. Yapılandırma ve Uygulama Başlatma
dotenv.config();
const app = express();

// 2. Rota Dosyalarını İçeri Aktarma
const authRoutes = require('./routes/auth');
const messageRoutes = require('./routes/messages'); // Yeni eklediğin dosya

// 3. Modeller (Opsiyonel: Eğer index içinde kullanmıyorsan silebilirsin)
const User = require('./models/User');
const Skill = require('./models/Skill');

// 4. Middleware (Ara Yazılımlar)
app.use(cors());
app.use(express.json());

// 5. Veritabanı Bağlantısı
const MONGO_URI = process.env.MONGO_URI;
mongoose.connect(MONGO_URI)
    .then(() => console.log('🚀 SkillX Database Connected!'))
    .catch((err) => console.error('❌ DB Connection Error:', err.message));

// 6. --- API ROUTES ---

// Ana Sayfa Kontrolü
app.get('/', (req, res) => {
    res.send('SkillX API is running!');
});

// Kimlik Doğrulama Rotaları (Login/Register artık auth.js içinde)
app.use('/api/auth', authRoutes);

// Mesajlaşma Rotaları (Yeni eklediğimiz sistem)
app.use('/api/messages', messageRoutes);

// Yetenek Rotaları (Bunlar şimdilik burada kalabilir)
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
        if (!owner) return res.status(400).json({ message: "Owner ID is missing!" });
        const newSkill = new Skill({ title, description, category, owner });
        await newSkill.save();
        res.status(201).json(newSkill);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/skills/:id', async (req, res) => {
    try {
        const deletedSkill = await Skill.findByIdAndDelete(req.params.id);
        if (!deletedSkill) return res.status(404).json({ message: "Skill not found." });
        res.json({ message: "Skill deleted." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 7. --- SERVER LISTEN ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`💻 Server running on http://localhost:${PORT}`);
});