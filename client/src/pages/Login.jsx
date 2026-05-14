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
    <div className="auth-page">
      <div className="auth-card">
        {/* ── Logo ── */}
        <div className="auth-logo-area">
          <div className="logo-dot" />
          <span className="logo">SkillX</span>
        </div>

        {/* ── Heading ── */}
        <h2 className="auth-heading">
          {isRegister ? 'Create an account' : 'Welcome back'}
        </h2>
        <p className="auth-subtitle">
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
            <div className="auth-error">{error}</div>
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
        <p className="auth-footer">
          {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          <span className="auth-switch-link" onClick={switchMode}>
            {isRegister ? 'Sign in' : 'Register'}
          </span>
        </p>
      </div>
    </div>
  );
}
