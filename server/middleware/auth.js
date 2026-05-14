const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.header('Authorization');
        const token = authHeader && authHeader.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ message: 'Erişim reddedildi, token bulunamadı.' });
        }

        // index.js'deki secret key ile aynı olmalı
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Geçersiz token.' });
    }
};

// BURASI ÇOK KRİTİK: Dışarıya bir fonksiyon olarak açıyoruz
module.exports = authMiddleware;