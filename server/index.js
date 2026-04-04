const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// 1. Modeli içeri al (Hatanın çözümü tam olarak bu satırda)
const Post = require('./models/Post');

// Gizli değişkenleri (.env) yükle
dotenv.config();

const app = express();

// 2. Middleware (Ara Yazılımlar)
app.use(cors());
app.use(express.json()); // Bu satır olmadan POST istekleri çalışmaz!

// 3. MongoDB Bağlantısı
const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('🚀 SkillX Veritabanına Başarıyla Bağlandı!');
    })
    .catch((err) => {
        console.error('❌ Veritabanı bağlantı hatası:', err.message);
    });

// --- 4. KÜTÜPHANE ROTALARI (API) ---

// Test Rotası (Tarayıcıdan bakmak için)
app.get('/', (req, res) => {
    res.send('SkillX API Çalışıyor! Veritabanı bağlantısı aktif.');
});

// Yeni İçerik Ekleme (POST) - Thunder Client ile burayı test ediyoruz
app.post('/api/posts', async (req, res) => {
    try {
        const newPost = new Post(req.body); // Gelen veriyi kütüphane formatına sok
        const savedPost = await newPost.save(); // MongoDB'ye kaydet
        res.status(201).json(savedPost); // Kaydedilen veriyi geri döndür
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Tüm İçerikleri Getirme (GET)
app.get('/api/posts', async (req, res) => {
    try {
        const posts = await Post.find(); // Tüm notları raflardan çek
        res.json(posts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. Sunucuyu Başlat
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`💻 Sunucu http://localhost:${PORT} adresinde çalışıyor.`);
    console.log('Durdurmak için terminalde Ctrl + C yapabilirsin.');
});