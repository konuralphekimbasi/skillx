const express = require('express');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const User    = require('../models/User');

const router = express.Router();

// ─────────────────────────────────────────────
// Helper: JWT oluşturma
// ─────────────────────────────────────────────
function signToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET || "SKILLX_SECRET_KEY", // .env yoksa yedek anahtar
    { expiresIn: '24h' }
  );
}

// ─────────────────────────────────────────────
// POST /api/auth/register
// ─────────────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Tüm alanlar zorunludur.' });
    }

    // --- Okan Üniversitesi Email Kontrolü ---
    if (!email.toLowerCase().endsWith('@okan.edu.tr')) {
      return res.status(400).json({ message: 'Sadece @okan.edu.tr uzantılı mailler kabul edilir.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'Şifre en az 8 karakter olmalıdır.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Bu email adresi zaten kayıtlı.' });
    }

    // Şifreyi hashle
    const hashedPassword = await bcrypt.hash(password, 10);

    // Yeni kullanıcıyı kaydet (passwordHash olarak!)
    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash: hashedPassword, 
      skillsTeach:  [],
      skillsLearn:  [],
      rating:       0,
      sessions:     0,
    });

    const token = signToken(newUser);
    return res.status(201).json({
      token,
      user: {
        id:       newUser._id,
        name:     newUser.name,
        email:    newUser.email,
        teach:    newUser.skillsTeach,
        learn:    newUser.skillsLearn,
        initials: name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
        color:    'purple',
      },
    });
  } catch (err) {
    console.error('[POST /api/auth/register]', err);
    return res.status(500).json({ message: 'Sunucu hatası oluştu.' });
  }
});

// ─────────────────────────────────────────────
// POST /api/auth/login
// ─────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email ve şifre gereklidir.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Geçersiz email veya şifre.' });
    }

    // DÜZELTME: user.password yerine user.passwordHash kullanıyoruz
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Geçersiz email veya şifre.' });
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
    return res.status(500).json({ message: 'Sunucu hatası oluştu.' });
  }
});

module.exports = router;