// src/pages/ProfilePage.jsx
import { useState, useEffect } from 'react';
import StarRating from '../components/StarRating';

/**
 * ProfilePage
 *
 * Props:
 *   user         – user object (own or peer). May have either
 *                  teach/learn (frontend) or skillsTeach/skillsLearn (DB).
 *                  App.jsx normalises this via normaliseUser(), but we
 *                  defensively handle both here too.
 *   isOwnProfile – true = editable, false = read-only peer view
 *   reviews      – [{ from, rating, text }]
 *   onToast      – (msg: string) => void
 *   onSave       – async ({ teach, learn }) => void  — PATCH handled in App
 *   onBack       – () => void | null
 */
export default function ProfilePage({
  user,
  isOwnProfile = true,
  reviews      = [],
  onToast,
  onSave,
  onBack,
}) {
  const [skills,   setSkills]   = useState({ teach: [], learn: [] });
  const [newSkill, setNewSkill] = useState('');
  const [mode,     setMode]     = useState('teach');
  const [saving,   setSaving]   = useState(false);

  // Re-sync local skill state whenever the displayed user changes.
  // Handles both naming conventions: teach (frontend) and skillsTeach (DB).
  useEffect(() => {
    setSkills({
      teach : user?.teach ?? user?.skillsTeach ?? [],
      learn : user?.learn ?? user?.skillsLearn ?? [],
    });
    setNewSkill('');
    setMode('teach');
  }, [user]);

  async function addSkill() {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    const updated = { ...skills, [mode]: [...skills[mode], trimmed] };
    setSkills(updated);
    setNewSkill('');
    setSaving(true);
    try {
      await onSave?.(updated);
    } finally {
      setSaving(false);
    }
  }

  async function removeSkill(type, skill) {
    const updated = { ...skills, [type]: skills[type].filter((s) => s !== skill) };
    setSkills(updated);
    setSaving(true);
    try {
      await onSave?.(updated);
    } finally {
      setSaving(false);
    }
  }

  if (!user) return null;

  // Avatar colour: DB stores avatarColor, mock data stores color
  const avatarColor = user.avatarColor ?? user.color ?? 'purple';
  const colorMap = {
    purple : { bg: 'var(--accent-bg2)', color: 'var(--accent2)' },
    green  : { bg: 'var(--green-bg)',   color: 'var(--green)'   },
    amber  : { bg: 'var(--amber-bg)',   color: 'var(--amber)'   },
    coral  : { bg: 'var(--coral-bg)',   color: 'var(--coral)'   },
  };
  const avatarStyle = colorMap[avatarColor] ?? colorMap.purple;

  return (
    <div className="content">

      {/* Back button — only shown when viewing a peer's profile */}
      {onBack && (
        <button
          onClick={onBack}
          className="btn btn-outline"
          style={{ marginBottom: 20, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px' }}
        >
          ← Back to search
        </button>
      )}

      {/* Read-only banner — peer view */}
      {!isOwnProfile && (
        <div style={{
          background   : 'var(--accent-bg)',
          border       : '1px solid rgba(124,110,245,0.2)',
          borderRadius : 'var(--radius-sm)',
          padding      : '10px 16px',
          fontSize     : 13,
          color        : 'var(--accent2)',
          marginBottom : 20,
          display      : 'flex',
          alignItems   : 'center',
          gap          : 8,
        }}>
          <span>◉</span>
          You are viewing <strong>{user.name}</strong>'s profile. Skills are read-only.
        </div>
      )}

      <div className="profile-layout">

        {/* ── Left card ── */}
        <div>
          <div className="profile-card">
            <div className="profile-banner" />
            <div className="profile-info">

              {/* Avatar */}
              <div
                className="profile-avatar"
                style={{ background: avatarStyle.bg, color: avatarStyle.color, border: '3px solid var(--surface)' }}
              >
                {user.initials ?? user.name?.charAt(0) ?? '?'}
              </div>

              <div className="profile-name">{user.name}</div>
              <div className="profile-dept">{user.dept}</div>
              {user.bio && <div className="profile-bio">{user.bio}</div>}

              {/* Stats */}
              <div className="profile-stats">
                <div className="profile-stat">
                  <div className="profile-stat-num">
                    {user.rating != null ? Number(user.rating).toFixed(1) : '—'}
                  </div>
                  <div className="profile-stat-label">Rating</div>
                </div>
                <div className="profile-stat">
                  <div className="profile-stat-num">{user.sessions ?? 0}</div>
                  <div className="profile-stat-label">Sessions</div>
                </div>
                <div className="profile-stat">
                  <div className="profile-stat-num">
                    {typeof user.reviews === 'number' ? user.reviews : reviews.length}
                  </div>
                  <div className="profile-stat-label">Reviews</div>
                </div>
              </div>

              {/* Skills */}
              <div className="skill-section">
                <div className="skill-section-title">Teaches</div>
                <div className="tags" style={{ marginBottom: 12 }}>
                  {skills.teach.length === 0
                    ? <span style={{ fontSize: 12, color: 'var(--text3)' }}>None listed</span>
                    : skills.teach.map((s) => (
                        <span
                          key={s}
                          className="tag tag-teach"
                          style={{ cursor: isOwnProfile ? 'pointer' : 'default' }}
                          onClick={() => isOwnProfile && removeSkill('teach', s)}
                          title={isOwnProfile ? 'Click to remove' : undefined}
                        >
                          {s}{isOwnProfile ? ' ×' : ''}
                        </span>
                      ))
                  }
                </div>

                <div className="skill-section-title">Wants to learn</div>
                <div className="tags">
                  {skills.learn.length === 0
                    ? <span style={{ fontSize: 12, color: 'var(--text3)' }}>None listed</span>
                    : skills.learn.map((s) => (
                        <span
                          key={s}
                          className="tag tag-learn"
                          style={{ cursor: isOwnProfile ? 'pointer' : 'default' }}
                          onClick={() => isOwnProfile && removeSkill('learn', s)}
                          title={isOwnProfile ? 'Click to remove' : undefined}
                        >
                          {s}{isOwnProfile ? ' ×' : ''}
                        </span>
                      ))
                  }
                </div>

                {isOwnProfile && saving && (
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 8 }}>
                    Saving to database…
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Right panel ── */}
        <div>
          {isOwnProfile && (
            <>
              <div className="section-header">
                <div className="section-title">Add a Skill</div>
              </div>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 20, marginBottom: 24 }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                  <button
                    className={`btn ${mode === 'teach' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setMode('teach')}
                    style={{ flex: 1 }}
                  >
                    + Teach
                  </button>
                  <button
                    className={`btn ${mode === 'learn' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setMode('learn')}
                    style={{ flex: 1 }}
                  >
                    + Learn
                  </button>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="form-input"
                    placeholder={`e.g. ${mode === 'teach' ? 'Python, Guitar, Photoshop' : 'French, Piano, React'}`}
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addSkill()}
                  />
                  <button
                    className="btn btn-primary"
                    onClick={addSkill}
                    style={{ padding: '10px 18px', whiteSpace: 'nowrap' }}
                    disabled={saving}
                  >
                    {saving ? '…' : 'Add'}
                  </button>
                </div>
              </div>
            </>
          )}

          <div className="section-header">
            <div className="section-title">
              {isOwnProfile ? 'My Reviews' : `Reviews for ${user.name}`}
            </div>
          </div>

          {reviews.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">⭐</div>
              <div className="empty-title">No reviews yet</div>
              <div className="empty-sub">
                {isOwnProfile
                  ? 'Complete skill exchanges to receive your first review.'
                  : 'This user has no reviews yet.'}
              </div>
            </div>
          ) : (
            reviews.map((r, i) => (
              <div key={i} className="review-card">
                <div className="review-header">
                  <span className="review-name">{r.from}</span>
                  <StarRating rating={r.rating} size={11} />
                </div>
                <div className="review-text">{r.text}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
