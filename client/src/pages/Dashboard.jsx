// Dashboard — summary stats, smart match, and recommended peers.
import { useMemo } from 'react';
import SkillCard from '../components/SkillCard';
import Avatar   from '../components/Avatar';

export default function Dashboard({
  users          = [],
  conversations  = [],
  matchedUsers   = [],
  totalReviews,
  onNavigate,
  onMessage,
  onViewProfile,
}) {
  const studentCount  = users.length;
  const exchangeCount = conversations.length;

  // Counts unique skills across all visible users for the 'Skills Listed' stat card.
  const skillCount = useMemo(() => {
    const all = new Set();
    users.forEach((u) => {
      (u.teach ?? u.skillsTeach ?? []).forEach((s) => all.add(s.toLowerCase().trim()));
      (u.learn ?? u.skillsLearn ?? []).forEach((s) => all.add(s.toLowerCase().trim()));
    });
    return all.size;
  }, [users]);

  const reviewCount = totalReviews ?? users.length * 3;

  const avgRating = useMemo(() => {
    const rated = users.filter((u) => u.rating > 0);
    if (!rated.length) return null;
    return (rated.reduce((sum, u) => sum + u.rating, 0) / rated.length).toFixed(1);
  }, [users]);

  const recommended = users.slice(0, 6);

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
      destination: null,
      arrowColor : 'var(--coral)',
    },
  ];

  return (
    <div className="content">

      {/* Stats row */}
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
              {clickable && <span className="stat-arrow" style={{ color: arrowColor }}>→</span>}
            </div>
          );
        })}
      </div>

      {/* Smart Matches */}
      {matchedUsers.length > 0 && (
        <>
          <div className="section-header">
            <div className="section-title">✨ Recommended Matches</div>
            <button className="see-all" onClick={() => onNavigate?.('search')}>
              See all →
            </button>
          </div>

          <div style={{
            display        : 'flex',
            gap            : 14,
            overflowX      : 'auto',
            paddingBottom  : 8,
            marginBottom   : 28,
            scrollbarWidth : 'thin',
          }}>
            {matchedUsers.map((match) => (
              <div
                key={match.id ?? match._id}
                style={{
                  background    : 'var(--surface)',
                  border        : '1px solid var(--border)',
                  borderRadius  : 'var(--radius)',
                  padding       : '16px',
                  minWidth      : 196,
                  maxWidth      : 196,
                  display       : 'flex',
                  flexDirection : 'column',
                  gap           : 10,
                  backdropFilter: 'blur(12px)',
                  flexShrink    : 0,
                }}
              >
                {/* Match score badge */}
                <div style={{
                  alignSelf   : 'flex-start',
                  background  : 'rgba(99,102,241,0.12)',
                  border      : '1px solid rgba(99,102,241,0.3)',
                  borderRadius: 20,
                  padding     : '2px 9px',
                  fontSize    : 11,
                  fontWeight  : 600,
                  color       : '#818cf8',
                  whiteSpace  : 'nowrap',
                }}>
                  🔗 {match.matchScore} skill{match.matchScore !== 1 ? 's' : ''} match
                </div>

                {/* Avatar + name */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Avatar
                    user={{
                      initials   : match.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
                      color      : match.avatarColor || match.color || 'purple',
                      avatarColor: match.avatarColor || match.color || 'purple',
                    }}
                    size={36}
                  />
                  <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text1)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {match.name}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {match.dept || '—'}
                    </div>
                  </div>
                </div>

                {/* Teach skills preview */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, minHeight: 22 }}>
                  {(match.teach ?? match.skillsTeach ?? []).slice(0, 3).map((s) => (
                    <span key={s} className="tag tag-teach" style={{ fontSize: 10 }}>{s}</span>
                  ))}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 6, marginTop: 'auto' }}>
                  <button
                    className="btn btn-primary"
                    style={{ flex: 1, padding: '6px 0', fontSize: 12 }}
                    onClick={() => onMessage?.(match)}
                  >
                    Start Chat
                  </button>
                  <button
                    className="btn btn-outline"
                    style={{ padding: '6px 10px', fontSize: 12 }}
                    onClick={() => onViewProfile?.(match)}
                    title="View profile"
                  >
                    👤
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Recommended peers */}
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
