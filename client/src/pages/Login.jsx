// src/pages/Login.jsx
import { useState } from 'react';
import axios from 'axios';

/**
 * Login / Register
 *
 * A single component that handles both sign-in and account creation.
 * Toggle between modes with the link at the bottom.
 *
 * Props:
 *   onLoginSuccess – (user: object) => void
 *     Called with the user object on successful login OR registration.
 *     App.jsx stores it in state and in localStorage.
 */
export default function Login({ onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const switchMode = () => {
    setIsRegister((v) => !v);
    setError('');
    setForm({ name: '', email: '', password: '', confirmPassword: '' });
  };

  const validate = () => {
    if (isRegister) {
      if (!form.name.trim())
        return 'Please enter your full name.';
      if (!form.email.toLowerCase().endsWith('@okan.edu.tr'))
        return 'Please use your university email (@okan.edu.tr).';
      if (form.password.length < 8)
        return 'Password must be at least 8 characters.';
      if (!/\d/.test(form.password))
        return 'Password must contain at least one number.';
      if (form.password !== form.confirmPassword)
        return 'Passwords do not match.';
    }
    if (!form.email.includes('@'))
      return 'Please enter a valid email address.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) { setError(validationError); return; }

    setError('');
    setLoading(true);

    const endpoint = isRegister
      ? 'http://localhost:5000/api/auth/register'
      : 'http://localhost:5000/api/auth/login';

    const payload = isRegister
      ? { name: form.name, email: form.email, password: form.password }
      : { email: form.email, password: form.password };

    try {
      const { data } = await axios.post(endpoint, payload);
      // Expected response shape: { token: string, user: { id, name, email, ... } }
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
      minHeight: '100vh',
      background: 'var(--bg)',
    }}>
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border2)',
        borderRadius: 'var(--radius-xl)',
        padding: '40px 36px',
        width: '100%',
        maxWidth: 420,
      }}>
        {/* ── Logo ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32 }}>
          <div style={{
            width: 12, height: 12,
            borderRadius: '50%',
            background: 'var(--accent)',
            boxShadow: '0 0 10px var(--accent)',
          }} />
          <span style={{
            fontFamily: "'Syne', sans-serif",
            fontWeight: 800,
            fontSize: 24,
            letterSpacing: '-0.5px',
            color: 'var(--text)',
          }}>
            SkillX
          </span>
        </div>

        {/* ── Heading ── */}
        <h2 style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: 20,
          fontWeight: 700,
          marginBottom: 6,
          color: 'var(--text)',
        }}>
          {isRegister ? 'Create an account' : 'Welcome back'}
        </h2>
        <p style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 28 }}>
          {isRegister
            ? 'Join the peer skill exchange community.'
            : 'Sign in to continue to SkillX.'}
        </p>

        {/* ── Form ── */}
        <form onSubmit={handleSubmit} noValidate>
          {isRegister && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="form-input"
                type="text"
                name="name"
                placeholder="Konuralp Hekimbaşı"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="email"
              name="email"
              placeholder="you@okan.edu.tr"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              name="password"
              placeholder={isRegister ? 'Min. 8 characters' : '••••••••'}
              value={form.password}
              onChange={handleChange}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              required
            />
          </div>

          {isRegister && (
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                className="form-input"
                type="password"
                name="confirmPassword"
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>
          )}

          {/* Error message */}
          {error && (
            <div style={{
              background: 'var(--coral-bg)',
              border: '1px solid rgba(255,107,107,0.2)',
              borderRadius: 'var(--radius-sm)',
              padding: '9px 12px',
              fontSize: 12,
              color: 'var(--coral)',
              marginBottom: 14,
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: 12, fontSize: 14, marginTop: 4 }}
            disabled={loading}
          >
            {loading
              ? 'Please wait…'
              : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        {/* ── Toggle ── */}
        <p style={{ fontSize: 13, color: 'var(--text3)', textAlign: 'center', marginTop: 20 }}>
          {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          <span
            style={{ color: 'var(--accent2)', cursor: 'pointer', fontWeight: 500 }}
            onClick={switchMode}
          >
            {isRegister ? 'Sign in' : 'Register'}
          </span>
        </p>
      </div>
    </div>
  );
}
