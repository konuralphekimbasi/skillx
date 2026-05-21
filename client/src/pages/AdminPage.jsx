// src/pages/AdminPage.jsx
import { useState, useEffect } from 'react';
import Avatar from '../components/Avatar';

/**
 * AdminPage
 *
 * Props:
 *   users       – array of admin user records:
 *                 { id, name, email, dept, sessions, status: 'active'|'flagged'|'warning' }
 *   allUsers    – full user list (for resolving avatars by id)
 *   platformStats – optional override for the summary cards:
 *                 { totalSessions }  — computed from `users` if omitted
 *   onFlagUser  – (userId: number) => void — wire to PATCH /admin/users/:id
 *   onToast     – (message: string) => void
 */
const STATUS_STYLES = {
  active  : { background: 'rgba(34,197,94,0.12)',  border: '1px solid rgba(34,197,94,0.35)',  color: '#22c55e' },
  warning : { background: 'rgba(251,191,36,0.12)', border: '1px solid rgba(251,191,36,0.35)', color: '#fbbf24' },
  flagged : { background: 'rgba(239,68,68,0.12)',  border: '1px solid rgba(239,68,68,0.35)',  color: '#ef4444' },
};

export default function AdminPage({
  users: usersProp = [],
  allUsers = [],
  platformStats,
  onUpdateStatus,
  onToast,
}) {
  // Local copy so the UI updates optimistically without waiting for the server.
  const [users, setUsers] = useState(usersProp);

  // Sync whenever App re-fetches (e.g. on admin panel navigation).
  useEffect(() => { setUsers(usersProp); }, [usersProp]);

  function handleStatusChange(id, newStatus) {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: newStatus } : u))
    );
    onUpdateStatus?.(id, newStatus);
  }

  const totalSessions =
    platformStats?.totalSessions ?? users.reduce((acc, u) => acc + (u.conversationCount ?? 0), 0);
  const flaggedCount = users.filter((u) => u.status === 'flagged').length;

  return (
    <div className="content">
      {/* ── Summary stats ── */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: 28 }}>
        <div className="stat-card purple">
          <div className="stat-label">Total Users</div>
          <div className="stat-value">{users.length}</div>
          <div className="stat-sub">registered students</div>
        </div>
        <div className="stat-card coral">
          <div className="stat-label">Flagged</div>
          <div className="stat-value">{flaggedCount}</div>
          <div className="stat-sub">need review</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Total Sessions</div>
          <div className="stat-value">{totalSessions}</div>
          <div className="stat-sub">exchanges completed</div>
        </div>
      </div>

      {/* ── User table ── */}
      <div className="section-header">
        <div className="section-title">User Management</div>
      </div>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
        <table className="admin-table">
          <thead>
            <tr>
              {['User', 'Department', 'Email', 'Chats', 'Status', 'Action'].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              // Try to find the full user object for the avatar; fall back to a stub.
              const fullUser = allUsers.find((x) => x.id === u.id) ?? {
                initials: u.name.split(' ').map((n) => n[0]).join('').slice(0, 2),
                color: 'purple',
              };
              return (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Avatar user={fullUser} size={32} />
                      <span style={{ fontWeight: 500 }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text2)' }}>{u.dept}</td>
                  <td style={{ color: 'var(--text3)', fontSize: 12 }}>{u.email}</td>
                  <td>{u.conversationCount ?? 0}</td>
                  <td>
                    <span className={`badge badge-${u.status}`}>{u.status}</span>
                  </td>
                  <td>
                    <select
                      value={u.status}
                      onChange={(e) => handleStatusChange(u.id, e.target.value)}
                      style={{
                        ...STATUS_STYLES[u.status] ?? STATUS_STYLES.active,
                        borderRadius    : 8,
                        padding         : '4px 10px',
                        fontSize        : 12,
                        fontWeight      : 500,
                        cursor          : 'pointer',
                        outline         : 'none',
                        appearance      : 'none',
                        WebkitAppearance: 'none',
                        backdropFilter  : 'blur(4px)',
                        minWidth        : 100,
                      }}
                    >
                      <option value="active">Active</option>
                      <option value="warning">Warning</option>
                      <option value="flagged">Flagged</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
