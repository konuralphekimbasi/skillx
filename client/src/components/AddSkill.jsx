import React, { useState } from 'react';
import axios from 'axios';

const AddSkill = ({ userId, onSkillAdded }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('Music');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/skills', {
                title, description, category, owner: userId
            });
            alert("Skill added successfully! 🎸");
            setTitle(''); setDescription(''); // Formu temizle
            onSkillAdded(); // Listeyi yenilemek için ana componenti tetikle
        } catch (err) {
            alert("Failed to add skill.");
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ marginBottom: '30px', padding: '20px', border: '1px solid #eee', borderRadius: '10px' }}>
            <h3>Share a New Skill</h3>
            <input type="text" placeholder="Skill Title (e.g. Lead Guitar)" value={title} onChange={(e) => setTitle(e.target.value)} required style={{ display: 'block', width: '100%', marginBottom: '10px' }} />
            <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} required style={{ display: 'block', width: '100%', marginBottom: '10px' }} />
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ display: 'block', marginBottom: '10px' }}>
                <option value="Music">Music</option>
                <option value="Software">Software</option>
                <option value="Art">Art</option>
            </select>
            <button type="submit" style={{ backgroundColor: '#007bff', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer' }}>Add Skill</button>
        </form>
    );
};

export default AddSkill;