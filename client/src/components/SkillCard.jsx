import Avatar from './Avatar';
import StarRating from './StarRating';

export default function SkillCard({ user, onMessage, onView }) {
  const teaches = user.teach ?? user.skillsTeach ?? [];
  const learns  = user.learn ?? user.skillsLearn ?? [];

  return (
    <div className="user-card">
      <div className="user-card-top">
        <Avatar user={user} size={44} />
        <div style={{ flex: 1 }}>
          <div className="user-card-name">{user.name}</div>
          <div className="user-card-dept">{user.dept}</div>
        </div>
        <StarRating rating={user.rating ?? 0} />
      </div>

      <div className="skill-row">
        <div className="skill-row-label">Teaches</div>
        <div className="tags">
          {teaches.length > 0
            ? teaches.map((s) => <span key={s} className="tag tag-teach">{s}</span>)
            : <span style={{ fontSize: 12, color: 'var(--text3)' }}>None listed</span>
          }
        </div>
      </div>

      <div className="skill-row">
        <div className="skill-row-label">Wants to learn</div>
        <div className="tags">
          {learns.length > 0
            ? learns.map((s) => <span key={s} className="tag tag-learn">{s}</span>)
            : <span style={{ fontSize: 12, color: 'var(--text3)' }}>None listed</span>
          }
        </div>
      </div>

      <div className="card-actions">
        <button className="btn btn-primary" onClick={() => onMessage?.(user)}>
          💬 Message
        </button>
        <button className="btn btn-outline" onClick={() => onView?.(user)}>
          View Profile
        </button>
      </div>
    </div>
  );
}
