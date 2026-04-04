const mongoose = require('mongoose');

// Şemayı tanımlıyoruz
const postSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    mediaUrl: { type: String },
    category: { type: String, default: 'Genel' },
    author: { type: String, default: 'Konuralp' },
    createdAt: { type: Date, default: Date.now }
});

// BURASI EN KRİTİK NOKTA: module.exports (S TAKISINA DİKKAT!)
module.exports = mongoose.model('Post', postSchema);