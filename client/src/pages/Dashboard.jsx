// src/pages/Dashboard.jsx
import SkillCard from '../components/SkillCard';

/**
 * Dashboard
 *
 * Props:
 *   users          – array of user objects to display as recommended peers
 *   stats          – { students, exchanges, skills, reviews }
 *   onNavigate     – (pageId: string) => void
 *   onMessage      – (user) => void
 *   onViewProfile  – (user) => void  ← now receives the actual user object
 */
export default function Dashboard({ users = [], stats = {}, onNavigate, onMessage, onViewProfile }) {
  const {
    students  = 284,
    exchanges = 67,
    skills    = 143,
    reviews   = 521,
  } = stats;

  const recommended = users.slice(0, 6);

  return (
    <div className="content">
      {/* ── Stats row ── */}
      <div className="stats-grid">
        <div className="stat-card purple">
          <div className="stat-label">Total Students</div>
          <div className="stat-value">{students}</div>
          <div className="stat-sub">+18 this week</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Active Exchanges</div>
          <div className="stat-value">{exchanges}</div>
          <div className="stat-sub">ongoing sessions</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-label">Skills Listed</div>
          <div className="stat-value">{skills}</div>
          <div className="stat-sub">across 12 categories</div>
        </div>
        <div className="stat-card coral">
          <div className="stat-label">Reviews Given</div>
          <div className="stat-value">{reviews}</div>
          <div className="stat-sub">avg rating 4.7</div>
        </div>
      </div>

      {/* ── Recommended peers ── */}
      <div className="section-header">
        <div className="section-title">Recommended Peers</div>
        <button className="see-all" onClick={() => onNavigate?.('search')}>
          See all →
        </button>
      </div>

      <div className="users-grid">
        {recommended.map((peer) => (
          <SkillCard
            key={peer.id}
            user={peer}
            onMessage={onMessage}
            onView={onViewProfile}   // passes the peer object up to App
          />
        ))}
      </div>
    </div>
  );
}
