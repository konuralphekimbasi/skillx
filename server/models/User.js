const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    studentId: { type: String, required: true, unique: true }, // SRS REQ-1 
    email: { type: String, required: true, unique: true }, // SRS BR-1 (University Email) 
    password: { type: String, required: true }, // SRS REQ-2 (Policy) [cite: 70]
    skillsTeach: [{ type: String }], // REQ-15 [cite: 98]
    skillsLearn: [{ type: String }], // REQ-16 [cite: 99]
    profilePicture: { type: String, default: "" }, // REQ-14 [cite: 97]
    rating: { type: Number, default: 0 } // REQ-19 [cite: 108]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);