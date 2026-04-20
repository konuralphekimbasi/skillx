// src/pages/SearchPage.jsx
import { useState } from 'react';
import SkillCard from '../components/SkillCard';

const FILTER_DEPT_MAP = {
  Technology: (u) => u.dept.includes('Engineering') || u.dept.includes('Computer'),
  Music:      (u) => u.dept.includes('Music'),
  Languages:  (u) => u.dept.includes('Language'),
  Business:   (u) => u.dept.includes('Business'),
  Design:     (u) => u.teach.some((s) => ['Design', 'Photoshop', 'Figma', 'UI', 'UX'].includes(s)),
};

/**
 * SearchPage
 *
 * Props:
 *   users       – full user array (current user already excluded by the parent)
 *   onMessage   – (user) => void
 *   onViewProfile – (user) => void
 */
export default function SearchPage({ users = [], onMessage, onViewProfile }) {
  const [query, setQuery]   = useState('');
  const [active, setActive] = useState('All');

  const filters = ['All', ...Object.keys(FILTER_DEPT_MAP)];

  const filtered = users.filter((u) => {
    const q = query.toLowerCase();
    const matchQuery =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.teach.some((s) => s.toLowerCase().includes(q)) ||
      u.dept.toLowerCase().includes(q);
    const matchFilter = active === 'All' || FILTER_DEPT_MAP[active]?.(u);
    return matchQuery && matchFilter;
  });

  return (
    <div className="content">
      {/* Search input */}
      <div style={{ marginBottom: 24, position: 'relative' }}>
        <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', pointerEvents: 'none' }}>
          🔍
        </span>
        <input
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '12px 16px 12px 40px', width: '100%', color: 'var(--text)', fontSize: 15, outline: 'none', fontFamily: 'inherit' }}
          placeholder="Search by skill, name, or department…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {/* Filter pills */}
      <div className="search-filters">
        {filters.map((f) => (
          <button key={f} className={`filter-btn ${active === f ? 'active' : ''}`} onClick={() => setActive(f)}>
            {f}
          </button>
        ))}
      </div>

      <div className="section-header">
        <div className="section-title">{filtered.length} peer{filtered.length !== 1 ? 's' : ''} found</div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">🔍</div>
          <div className="empty-title">No results found</div>
          <div className="empty-sub">Try a different skill or department</div>
        </div>
      ) : (
        <div className="users-grid">
          {filtered.map((user) => (
            <SkillCard key={user.id} user={user} onMessage={onMessage} onView={onViewProfile} />
          ))}
        </div>
      )}
    </div>
  );
}
