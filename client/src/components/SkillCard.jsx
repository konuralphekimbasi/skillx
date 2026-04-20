// src/components/SkillCard.jsx
import Avatar from './Avatar';
import StarRating from './StarRating';

/**
 * SkillCard
 *
 * Displays a peer's profile summary with their teach/learn tags and action buttons.
 *
 * Props:
 *   user      – full user object (id, name, initials, dept, color, rating, teach[], learn[])
 *   onMessage – callback when "Message" button is clicked; receives user as argument
 *   onView    – callback when "View Profile" is clicked; receives user as argument
 */
export default function SkillCard({ user, onMessage, onView }) {
  return (
    <div className="user-card">
      <div className="user-card-top">
        <Avatar user={user} size={44} />
        <div style={{ flex: 1 }}>
          <div className="user-card-name">{user.name}</div>
          <div className="user-card-dept">{user.dept}</div>
        </div>
        <StarRating rating={user.rating} />
      </div>

      <div className="skill-row">
        <div className="skill-row-label">Teaches</div>
        <div className="tags">
          {user.teach.map((s) => (
            <span key={s} className="tag tag-teach">{s}</span>
          ))}
        </div>
      </div>

      <div className="skill-row">
        <div className="skill-row-label">Wants to learn</div>
        <div className="tags">
          {user.learn.map((s) => (
            <span key={s} className="tag tag-learn">{s}</span>
          ))}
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
