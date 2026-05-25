// src/pages/ProfilePage.jsx
import { useState, useEffect } from 'react';
import StarRating from '../components/StarRating';

/**
 * ProfilePage
 *
 * Props:
 *   user          – user object to display (own or peer)
 *   isOwnProfile  – true = editable, false = read-only peer view
 *   reviews       – [{ _id, reviewerId, from, rating, comment }] fetched by App
 *   currentUserId – logged-in user's id string (used to block self-review)
 *   onToast       – (msg) => void
 *   onSave        – async ({ teach, learn }) => void   skills PATCH
 *   onSaveProfile – async ({ bio, dept })   => void   profile PATCH  [Task 2]
 *   onSubmitReview– async ({ targetUserId, rating, comment }) => void  [Task 3]
 *   onBack        – () => void | null
 */
export default function ProfilePage({
  user,
  isOwnProfile   = true,
  reviews        = [],
  currentUserId  = '',
  onToast,
  onSave,
  onSaveProfile,
  onSubmitReview,
  onBack,
}) {
  // ── Skills state ──────────────────────────────────────────────────────────
  const [skills,   setSkills]   = useState({ teach: [], learn: [] });
  const [newSkill, setNewSkill] = useState('');
  const [mode,     setMode]     = useState('teach');
  const [saving,   setSaving]   = useState(false);

  // ── Task 2: Edit Profile state ────────────────────────────────────────────
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm,    setProfileForm]    = useState({ bio: '', dept: '', avatarColor: 'purple' });
  const [savingProfile,  setSavingProfile]  = useState(false);

  // ── Task 3: Review state ──────────────────────────────────────────────────
  const [reviewRating,   setReviewRating]   = useState(0);
  const [reviewComment,  setReviewComment]  = useState('');
  const [hoveredStar,    setHoveredStar]    = useState(0);
  const [submittingReview, setSubmittingReview] = useState(false);
  // Has this user already reviewed this profile? Derived from reviews array.
  const alreadyReviewed = reviews.some(
    (r) => String(r.reviewerId) === String(currentUserId)
  );

  // Re-sync whenever the displayed user changes
  useEffect(() => {
    setSkills({
      teach : [...(user?.teach ?? user?.skillsTeach ?? [])],
      learn : [...(user?.learn ?? user?.skillsLearn ?? [])],
    });
    setNewSkill('');
    setMode('teach');
    setProfileForm({ bio: user?.bio ?? '', dept: user?.dept ?? '', avatarColor: user?.avatarColor ?? user?.color ?? 'purple' });
    setEditingProfile(false);
    setReviewRating(0);
    setReviewComment('');
  }, [user]);

  // ── Skill handlers ────────────────────────────────────────────────────────
  async function addSkill() {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (skills[mode].some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      onToast?.(`"${trimmed}" is already in your ${mode} list.`);
      return;
    }
    const updated = { ...skills, [mode]: [...skills[mode], trimmed] };
    setSkills(updated);
    setNewSkill('');
    setSaving(true);
    try { await onSave?.(updated); } finally { setSaving(false); }
  }

  async function removeSkill(type, skill) {
    const updated = { ...skills, [type]: skills[type].filter((s) => s !== skill) };
    setSkills(updated);
    setSaving(true);
    try { await onSave?.(updated); } finally { setSaving(false); }
  }

  // ── Task 2: Profile edit handlers ─────────────────────────────────────────
  function openProfileEdit() {
    setProfileForm({ bio: user?.bio ?? '', dept: user?.dept ?? '', avatarColor: user?.avatarColor ?? user?.color ?? 'purple' });
    setEditingProfile(true);
  }

  async function saveProfile() {
    setSavingProfile(true);
    try {
      await onSaveProfile?.({ bio: profileForm.bio, dept: profileForm.dept, avatarColor: profileForm.avatarColor });
      setEditingProfile(false);
    } catch (_) {
      // toast already shown by App
    } finally {
      setSavingProfile(false);
    }
  }

  // ── Task 3: Review handler ────────────────────────────────────────────────
  async function submitReview() {
    if (reviewRating === 0) { onToast?.('Please select a star rating.'); return; }
    if (!reviewComment.trim()) { onToast?.('Please write a comment.'); return; }
    setSubmittingReview(true);
    try {
      await onSubmitReview?.({
        targetUserId : user?._id ?? user?.id,
        rating       : reviewRating,
        comment      : reviewComment.trim(),
      });
      setReviewRating(0);
      setReviewComment('');
    } catch (_) {
      // toast already shown by App
    } finally {
      setSubmittingReview(false);
    }
  }

  if (!user) return null;

  const avatarColor = user.avatarColor ?? user.color ?? 'purple';
  const colorMap = {
    purple : { bg: 'var(--accent-bg2)', color: 'var(--accent2)' },
    green  : { bg: 'var(--green-bg)',   color: 'var(--green)'   },
    amber  : { bg: 'var(--amber-bg)',   color: 'var(--amber)'   },
    coral  : { bg: 'var(--coral-bg)',   color: 'var(--coral)'   },
  };
  const avatarStyle = colorMap[avatarColor] ?? colorMap.purple;

  const canReview = !isOwnProfile && !alreadyReviewed;

  return (
    <div className="content">
      {/* Back button */}
      {onBack && (
        <button
          onClick={onBack}
          className="btn btn-outline"
          style={{ marginBottom: 20, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px' }}
        >
          ← Back to search
        </button>
      )}

      {/* Peer-view banner */}
      {!isOwnProfile && (
        <div style={{
          background: 'var(--accent-bg)', border: '1px solid rgba(124,110,245,0.2)',
          borderRadius: 'var(--radius-sm)', padding: '10px 16px', fontSize: 13,
          color: 'var(--accent2)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8,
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
              <div
                className="profile-avatar"
                style={{ background: avatarStyle.bg, color: avatarStyle.color, border: '3px solid var(--surface)' }}
              >
                {user.initials ?? user.name?.charAt(0) ?? '?'}
              </div>

              <div className="profile-name">{user.name}</div>
              <div className="profile-dept">{user.dept || <em style={{ color: 'var(--text3)' }}>No department set</em>}</div>
              {user.bio
                ? <div className="profile-bio">{user.bio}</div>
                : isOwnProfile && <div className="profile-bio" style={{ color: 'var(--text3)', fontStyle: 'italic' }}>No bio yet — add one below.</div>
              }

              {/* Task 2: Edit Profile button (own profile only) */}
              {isOwnProfile && !editingProfile && (
                <button
                  onClick={openProfileEdit}
                  className="btn btn-outline"
                  style={{ marginTop: 12, width: '100%', fontSize: 13 }}
                >
                  ✏️ Edit Bio &amp; Department
                </button>
              )}

              {/* Task 2: Inline edit form */}
              {isOwnProfile && editingProfile && (
                <div style={{
                  marginTop: 12, background: 'var(--surface2)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)', padding: 14, display: 'flex', flexDirection: 'column', gap: 10,
                }}>
                  <div>
                    <label className="form-label">Department</label>
                    <input
                      className="form-input"
                      placeholder="e.g. Computer Engineering"
                      value={profileForm.dept}
                      onChange={(e) => setProfileForm((p) => ({ ...p, dept: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="form-label">Bio</label>
                    <textarea
                      className="form-input"
                      placeholder="Tell others what you're interested in exchanging…"
                      rows={3}
                      style={{ resize: 'vertical', height: 'auto' }}
                      value={profileForm.bio}
                      onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="form-label">Avatar Colour</label>
                    <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                      {['purple', 'green', 'amber', 'coral'].map((c) => {
                        const swatchColor = { purple: '#7c6ef5', green: '#3ecf8e', amber: '#f5a623', coral: '#ff6b6b' };
                        return (
                          <button
                            key={c}
                            onClick={() => setProfileForm((p) => ({ ...p, avatarColor: c }))}
                            title={c.charAt(0).toUpperCase() + c.slice(1)}
                            style={{
                              width        : 28,
                              height       : 28,
                              borderRadius : '50%',
                              background   : swatchColor[c],
                              border       : profileForm.avatarColor === c ? '3px solid var(--text)' : '2px solid transparent',
                              cursor       : 'pointer',
                              padding      : 0,
                              outline      : 'none',
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      className="btn btn-primary"
                      onClick={saveProfile}
                      disabled={savingProfile}
                      style={{ flex: 1 }}
                    >
                      {savingProfile ? 'Saving…' : 'Save'}
                    </button>
                    <button
                      className="btn btn-outline"
                      onClick={() => setEditingProfile(false)}
                      style={{ flex: 1 }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Stats */}
              <div className="profile-stats" style={{ marginTop: 16 }}>
                <div className="profile-stat">
                  <div className="profile-stat-num">
                    {user.rating != null && user.rating > 0 ? Number(user.rating).toFixed(1) : '—'}
                  </div>
                  <div className="profile-stat-label">Rating</div>
                </div>
                <div className="profile-stat">
                  <div className="profile-stat-num">{user.sessions ?? 0}</div>
                  <div className="profile-stat-label">Sessions</div>
                </div>
                <div className="profile-stat">
                  <div className="profile-stat-num">{reviews.length}</div>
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
                          key={s} className="tag tag-teach"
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
                          key={s} className="tag tag-learn"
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
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 8 }}>Saving…</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Right panel ── */}
        <div>
          {/* Add skill panel (own profile only) */}
          {isOwnProfile && (
            <>
              <div className="section-header">
                <div className="section-title">Add a Skill</div>
              </div>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 20, marginBottom: 24 }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                  <button className={`btn ${mode === 'teach' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setMode('teach')} style={{ flex: 1 }}>+ Teach</button>
                  <button className={`btn ${mode === 'learn' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setMode('learn')} style={{ flex: 1 }}>+ Learn</button>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="form-input"
                    placeholder={`e.g. ${mode === 'teach' ? 'Python, Guitar, Photoshop' : 'French, Piano, React'}`}
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addSkill()}
                  />
                  <button className="btn btn-primary" onClick={addSkill} style={{ padding: '10px 18px', whiteSpace: 'nowrap' }} disabled={saving}>
                    {saving ? '…' : 'Add'}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ── Task 3: Write a Review panel (peer profile only) ── */}
          {!isOwnProfile && canReview && (
            <>
              <div className="section-header">
                <div className="section-title">Write a Review</div>
              </div>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 20, marginBottom: 24 }}>
                {/* Interactive star picker */}
                <div style={{ marginBottom: 12 }}>
                  <div className="form-label">Your Rating</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        style={{
                          fontSize      : 28,
                          cursor        : 'pointer',
                          color         : star <= (hoveredStar || reviewRating) ? 'var(--amber)' : 'var(--surface3)',
                          transition    : 'color 0.1s',
                          userSelect    : 'none',
                        }}
                        onMouseEnter={() => setHoveredStar(star)}
                        onMouseLeave={() => setHoveredStar(0)}
                        onClick={() => setReviewRating(star)}
                        title={`${star} star${star > 1 ? 's' : ''}`}
                      >
                        ★
                      </span>
                    ))}
                    {reviewRating > 0 && (
                      <span style={{ fontSize: 13, color: 'var(--text2)', alignSelf: 'center', marginLeft: 6 }}>
                        {reviewRating} / 5
                      </span>
                    )}
                  </div>
                </div>

                {/* Comment */}
                <div className="form-group">
                  <label className="form-label">Your Comment</label>
                  <textarea
                    className="form-input"
                    placeholder={`Share your experience with ${user.name}…`}
                    rows={3}
                    style={{ resize: 'vertical', height: 'auto' }}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                  />
                </div>

                <button
                  className="btn btn-primary"
                  onClick={submitReview}
                  disabled={submittingReview}
                  style={{ width: '100%', padding: 11, fontSize: 14 }}
                >
                  {submittingReview ? 'Submitting…' : '⭐ Submit Review'}
                </button>
              </div>
            </>
          )}

          {/* Already reviewed notice */}
          {!isOwnProfile && alreadyReviewed && (
            <div style={{
              background: 'var(--green-bg)', border: '1px solid rgba(62,207,142,0.2)',
              borderRadius: 'var(--radius-sm)', padding: '10px 16px', fontSize: 13,
              color: 'var(--green)', marginBottom: 20,
            }}>
              ✓ You have already reviewed {user.name}.
            </div>
          )}

          {/* Reviews list */}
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
                  : `Be the first to review ${user.name}.`}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 480, overflowY: 'auto', paddingRight: 2 }}>
              {reviews.map((r, i) => {
                const reviewerInitial = (r.from ?? r.reviewerName ?? 'A').charAt(0).toUpperCase();
                const dateStr = (r.createdAt ?? r.date)
                  ? new Date(r.createdAt ?? r.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                  : null;
                return (
                  <div
                    key={r._id ?? i}
                    style={{
                      background    : 'rgba(255,255,255,0.03)',
                      border        : '1px solid var(--border)',
                      borderRadius  : 'var(--radius-sm)',
                      padding       : '14px 16px',
                      backdropFilter: 'blur(8px)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <div style={{
                          width          : 30,
                          height         : 30,
                          borderRadius   : '50%',
                          background     : 'var(--accent-bg2)',
                          color          : 'var(--accent2)',
                          display        : 'flex',
                          alignItems     : 'center',
                          justifyContent : 'center',
                          fontSize       : 12,
                          fontWeight     : 700,
                          flexShrink     : 0,
                          border         : '1px solid rgba(124,110,245,0.25)',
                        }}>
                          {reviewerInitial}
                        </div>
                        <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text1)' }}>
                          {r.from ?? r.reviewerName ?? 'A peer'}
                        </span>
                      </div>
                      <StarRating rating={r.rating} size={11} />
                    </div>
                    <p style={{ margin: 0, fontSize: 13, color: 'var(--text2)', lineHeight: 1.6, fontStyle: 'italic' }}>
                      "{r.comment ?? r.text}"
                    </p>
                    {dateStr && (
                      <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 8 }}>
                        {dateStr}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
