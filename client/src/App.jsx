import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Login from './pages/Login';
import SkillCard from './components/SkillCard';
import AddSkill from './components/AddSkill';

function App() {
  const [user, setUser] = useState(null);
  const [skills, setSkills] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Kullanıcı oturumunu ve yetenekleri kontrol et
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      fetchSkills(); 
    }
  }, []);

  // Yetenekleri API'den çek
  const fetchSkills = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/skills');
      setSkills(response.data);
    } catch (err) {
      console.error("Error fetching skills:", err);
    }
  };

  // --- SİLME FONKSİYONU (YENİ EKLENDİ) ---
  const handleDelete = async (skillId) => {
    if (window.confirm("Are you sure you want to remove this skill from the library?")) {
      try {
        await axios.delete(`http://localhost:5000/api/skills/${skillId}`);
        // Silme başarılı olduktan sonra listeyi yenile
        fetchSkills(); 
      } catch (err) {
        console.error("Delete error:", err);
        alert("Could not delete the skill. Is the server running?");
      }
    }
  };

  // Güvenli Çıkış yap
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.reload();
  };

  // Arama terimine göre filtrele (REQ-9)
  const filteredSkills = skills.filter(skill =>
    skill.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    skill.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '40px', backgroundColor: '#f9f9f9', minHeight: '100vh' }}>
      {user ? (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          
          {/* HEADER SECTION */}
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', padding: '20px', backgroundColor: 'white', borderRadius: '10px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
            <h1 style={{ margin: 0, color: '#333' }}>SkillX Library 📚</h1>
            <div>
              <span>Welcome, <strong>{user.name}</strong>! </span>
              <button onClick={handleLogout} style={{ marginLeft: '10px', color: '#dc3545', cursor: 'pointer', border: 'none', background: 'none', textDecoration: 'underline', fontWeight: 'bold' }}>Logout</button>
            </div>
          </header>

          {/* ADD SKILL SECTION (REQ-15) */}
          <section style={{ marginBottom: '40px', backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
            {/* MongoDB ID tutarsızlığı olmaması için hem id hem _id kontrolü yapıyoruz */}
            <AddSkill userId={user.id || user._id} onSkillAdded={fetchSkills} />
          </section>

          {/* SEARCH SECTION (REQ-9) */}
          <section style={{ marginBottom: '30px' }}>
            <input 
              type="text" 
              placeholder="🔍 Search for skills (e.g. Guitar, React, Python)..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%', padding: '15px', borderRadius: '10px', border: '2px solid #007bff', fontSize: '16px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', outline: 'none', boxSizing: 'border-box' }}
            />
          </section>

          {/* SKILLS LIST SECTION */}
          <section>
            <h2 style={{ marginBottom: '20px', color: '#444' }}>Global Skill Repository</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-start', gap: '20px' }}>
              {filteredSkills.length > 0 ? (
                filteredSkills.map(skill => (
                  <SkillCard 
                    key={skill._id} 
                    skill={skill} 
                    onDelete={handleDelete} // 👈 BURADA onDelete prop'unu geçtik!
                  />
                ))
              ) : (
                <div style={{ padding: '20px', backgroundColor: '#fff3cd', color: '#856404', borderRadius: '5px', width: '100%' }}>
                  {searchTerm ? "No skills match your search." : "Library is empty. Be the first to share your talent!"}
                </div>
              )}
            </div>
          </section>

        </div>
      ) : (
        <Login />
      )}
    </div>
  );
}

export default App;