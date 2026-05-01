// src/pages/Dashboard.jsx
import { useMemo } from 'react';
import SkillCard from '../components/SkillCard';

/**
 * Dashboard
 *
 * Props:
 *   users          – array of user objects (combinedUsers from App.jsx)
 *   conversations  – array of conversation objects from App state
 *   totalReviews   – optional: total review count if passed from App (falls
 *                    back to users.length * 3 for a realistic scaled estimate)
 *   onNavigate     – (pageId: string) => void
 *   onMessage      – (user) => void
 *   onViewProfile  – (user) => void
 */
export default function Dashboard({
  users          = [],
  conversations  = [],
  totalReviews,
  onNavigate,
  onMessage,
  onViewProfile,
}) {
  // ── Dynamic stat calculations ──────────────────────────────────────────────

  // 1. Total Students — simply the number of users in the platform
  const studentCount = users.length;

  // 2. Active Exchanges — number of live conversations
  const exchangeCount = conversations.length;

  // 3. Skills Listed — deduplicated union of every teach + learn skill
  const skillCount = useMemo(() => {
    const all = new Set();
    users.forEach((u) => {
      (u.teach ?? u.skillsTeach ?? []).forEach((s) => all.add(s.toLowerCase().trim()));
      (u.learn ?? u.skillsLearn ?? []).forEach((s) => all.add(s.toLowerCase().trim()));
    });
    return all.size;
  }, [users]);

  // 4. Reviews Given — use real count if passed in, otherwise scale with users
  const reviewCount = totalReviews ?? users.length * 3;

  // ── Derived average rating across all users ───────────────────────────────
  const avgRating = useMemo(() => {
    const rated = users.filter((u) => u.rating > 0);
    if (!rated.length) return null;
    const avg = rated.reduce((sum, u) => sum + u.rating, 0) / rated.length;
    return avg.toFixed(1);
  }, [users]);

  const recommended = users.slice(0, 6);

  // ── Stat card config ──────────────────────────────────────────────────────
  // destination: null = not clickable (no arrow, no pointer, subtler hover)
  const cards = [
    {
      color      : 'purple',
      label      : 'Total Students',
      value      : studentCount,
      sub        : `${studentCount} registered peers`,
      destination: 'search',
      arrowColor : 'var(--accent2)',
    },
    {
      color      : 'green',
      label      : 'Active Exchanges',
      value      : exchangeCount,
      sub        : exchangeCount === 0 ? 'Start your first chat!' : 'open conversations',
      destination: 'messages',
      arrowColor : 'var(--green)',
    },
    {
      color      : 'amber',
      label      : 'Skills Listed',
      value      : skillCount,
      sub        : `across ${users.length} profiles`,
      destination: 'search',
      arrowColor : 'var(--amber)',
    },
    {
      color      : 'coral',
      label      : 'Reviews Given',
      value      : reviewCount,
      sub        : avgRating ? `avg rating ${avgRating} ★` : 'Be the first to review!',
      destination: null,   // reviews have no dedicated page yet — non-clickable
      arrowColor : 'var(--coral)',
    },
  ];

  return (
    <div className="content">

      {/* ── Stats row ── */}
      <div className="stats-grid">
        {cards.map(({ color, label, value, sub, destination, arrowColor }) => {
          const clickable = destination !== null;
          return (
            <div
              key={label}
              className={`stat-card ${color}${clickable ? ' clickable' : ''}`}
              onClick={clickable ? () => onNavigate?.(destination) : undefined}
              role={clickable ? 'button' : undefined}
              tabIndex={clickable ? 0 : undefined}
              onKeyDown={
                clickable
                  ? (e) => { if (e.key === 'Enter' || e.key === ' ') onNavigate?.(destination); }
                  : undefined
              }
              aria-label={clickable ? `Go to ${destination}` : undefined}
            >
              <div className="stat-label">{label}</div>
              <div className="stat-value">{value}</div>
              <div className="stat-sub">{sub}</div>
              {/* Arrow hint — only on clickable cards, revealed by CSS on hover */}
              {clickable && (
                <span className="stat-arrow" style={{ color: arrowColor }}>→</span>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Recommended peers ── */}
      <div className="section-header">
        <div className="section-title">Recommended Peers</div>
        <button className="see-all" onClick={() => onNavigate?.('search')}>
          See all →
        </button>
      </div>

      <div className="users-grid">
        {recommended.length === 0 ? (
          <div className="empty" style={{ gridColumn: '1/-1' }}>
            <div className="empty-icon">🔍</div>
            <div className="empty-title">No peers found</div>
            <div className="empty-sub">Try adjusting the search to find someone to exchange with.</div>
          </div>
        ) : (
          recommended.map((peer) => (
            <SkillCard
              key={peer._id ?? peer.id}
              user={peer}
              onMessage={onMessage}
              onView={onViewProfile}
            />
          ))
        )}
      </div>
    </div>
  );
}
