import React, { useState } from 'react';
import axios from 'axios';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            // Backend'e istek gönderiyoruz
            const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
            
            // Başarılıysa Token'ı yerel hafızaya (LocalStorage) atıyoruz (REQ-20)
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            
            alert(`Hoş geldin, ${res.data.user.name}!`);
            window.location.href = '/'; // Ana sayfaya yönlendir
        } catch (err) {
            alert(err.response?.data?.message || "Giriş başarısız!");
        }
    };

    return (
        <div style={{ padding: '20px', maxWidth: '400px', margin: 'auto' }}>
            <h2>SkillX Giriş Yap</h2>
            <form onSubmit={handleLogin}>
                <input 
                    type="email" 
                    placeholder="E-posta (@okan.edu.tr)" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    style={{ display: 'block', width: '100%', marginBottom: '10px' }}
                    required 
                />
                <input 
                    type="password" 
                    placeholder="Şifre" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    style={{ display: 'block', width: '100%', marginBottom: '10px' }}
                    required 
                />
                <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none' }}>
                    Giriş Yap
                </button>
            </form>
        </div>
    );
};

export default Login;