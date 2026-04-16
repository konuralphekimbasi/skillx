const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Post = require('./models/Post');
const User = require('./models/User'); // 👈 Bu satır yoksa sunucu kayıt isteğini anlayamaz!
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

// 1. Test Route
app.get('/', (req, res) => {
    res.send('SkillX API is running!');
});

// 2. Create Post (POST)
app.post('/api/posts', async (req, res) => {
    try {
        const newPost = new Post(req.body);
        const savedPost = await newPost.save();
        res.status(201).json(savedPost);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// 3. Get All Posts (GET)
app.get('/api/posts', async (req, res) => {
    try {
        const posts = await Post.find();
        res.json(posts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. Delete Post (DELETE)
app.delete('/api/posts/:id', async (req, res) => {
    console.log("🚀 Delete request received for ID:", req.params.id);
    try {
        const deletedPost = await Post.findByIdAndDelete(req.params.id);
        if (!deletedPost) return res.status(404).json({ message: "Post not found" });
        res.json({ message: "Post deleted successfully!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 5. Update Post (PUT)
app.put('/api/posts/:id', async (req, res) => {
    try {
        const updatedPost = await Post.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true } // Güncellenmiş veriyi geri döndürmesi için
        );
        if (!updatedPost) return res.status(404).json({ message: "Post not found" });
        res.json(updatedPost);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});
const PORT = process.env.PORT || 5000;
// Test Kayıt Rotası
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password, studentId, name } = req.body;

        // BR-1: Üniversite e-posta kontrolü 
        if (!email.endsWith('@okan.edu.tr')) {
            return res.status(400).json({ message: "Sadece @okan.edu.tr kabul edilir." });
        }

        // REQ-3: Şifreyi şifreleme (Bcrypt ile) [cite: 71]
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            studentId,
            email,
            password: hashedPassword // Hashlenmiş şifreyi kaydet
        });

        await newUser.save();
        res.status(201).json({ message: "Kullanıcı başarıyla oluşturuldu!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Test Giriş Rotası (Login)
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Kullanıcı var mı kontrol et
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "Kullanıcı bulunamadı!" });
        }

        // 2. Şifreyi karşılaştır (REQ-3 & REQ-20) [cite: 71, 123]
        const bcrypt = require('bcryptjs');
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Hatalı şifre!" });
        }

        // 3. JWT (Kimlik Kartı) Oluştur (REQ-4) [cite: 72]
        const jwt = require('jsonwebtoken');
        const token = jwt.sign(
            { id: user._id }, 
            "SKILLX_SECRET_KEY", // Gerçek projede bunu .env dosyasına koyacağız
            { expiresIn: '24h' } // Token 24 saat geçerli olsun (REQ-20) [cite: 123]
        );

        res.json({
            message: "Giriş başarılı! Hoş geldin " + user.name,
            token,
            user: { id: user._id, name: user.name, email: user.email }
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
app.listen(PORT, () => {
    console.log(`💻 Server running on http://localhost:${PORT}`);
});