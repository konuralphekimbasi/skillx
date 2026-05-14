const mongoose = require('mongoose');

// Şema tanımı
const SkillSchema = new mongoose.Schema({
    title: { 
        type: String, 
        required: true 
    },
    description: { 
        type: String, 
        required: true 
    },
    category: { 
        type: String, 
        required: true 
    },
    owner: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    }
});

// DIŞA AKTARMA (En kritik satır burası)
module.exports = mongoose.model('Skill', SkillSchema);