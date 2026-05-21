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
  active      : { background: 'rgba(34,197,94,0.12)',   border: '1px solid rgba(34,197,94,0.35)',   color: '#22c55e' },
  warning     : { background: 'rgba(251,191,36,0.12)',  border: '1px solid rgba(251,191,36,0.35)',  color: '#fbbf24' },
  flagged     : { background: 'rgba(239,68,68,0.12)',   border: '1px solid rgba(239,68,68,0.35)',   color: '#ef4444' },
  deactivated : { background: 'rgba(107,114,128,0.12)', border: '1px solid rgba(107,114,128,0.3)',  color: '#9ca3af' },
};

export default function AdminPage({
  users: usersProp = [],
  allUsers = [],
  platformStats,
  onUpdateStatus,
  onToast,
}) {
  // Local copy so the UI updates optimistically without waiting for the server.
  const [users,        setUsers]        = useState(usersProp);
  const [filterStatus, setFilterStatus] = useState('all');

  // Sync whenever App re-fetches (e.g. on admin panel navigation).
  useEffect(() => { setUsers(usersProp); }, [usersProp]);

  function handleStatusChange(id, newStatus) {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: newStatus } : u))
    );
    onUpdateStatus?.(id, newStatus);
  }

  const totalChats   = platformStats?.totalSessions ?? users.reduce((acc, u) => acc + (u.conversationCount ?? 0), 0);
  const flaggedCount = users.filter((u) => u.status === 'flagged').length;
  const visibleUsers = filterStatus === 'all' ? users : users.filter((u) => u.status === filterStatus);

  return (
    <div className="content">
      {/* ── Summary stats ── */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: 28 }}>
        <div
          className="stat-card purple"
          onClick={() => setFilterStatus('all')}
          style={{ cursor: 'pointer', outline: filterStatus === 'all' ? '2px solid var(--accent)' : 'none', outlineOffset: 2 }}
        >
          <div className="stat-label">Total Users</div>
          <div className="stat-value">{users.length}</div>
          <div className="stat-sub">{filterStatus === 'all' ? '● showing all' : 'click to show all'}</div>
        </div>
        <div
          className="stat-card coral"
          onClick={() => setFilterStatus('flagged')}
          style={{ cursor: 'pointer', outline: filterStatus === 'flagged' ? '2px solid #ef4444' : 'none', outlineOffset: 2 }}
        >
          <div className="stat-label">Flagged</div>
          <div className="stat-value">{flaggedCount}</div>
          <div className="stat-sub">{filterStatus === 'flagged' ? '● filtering flagged' : 'click to filter'}</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Total Chats</div>
          <div className="stat-value">{totalChats}</div>
          <div className="stat-sub">active conversations</div>
        </div>
      </div>

      {/* ── User table ── */}
      <div className="section-header">
        <div className="section-title">User Management</div>
        {filterStatus !== 'all' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ ...STATUS_STYLES[filterStatus], borderRadius: 6, padding: '2px 10px', fontSize: 12, fontWeight: 600 }}>
              {filterStatus}
            </span>
            <button
              onClick={() => setFilterStatus('all')}
              style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 16, lineHeight: 1, padding: 0 }}
              title="Clear filter"
            >×</button>
          </div>
        )}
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
            {visibleUsers.map((u) => {
              const isDeactivated = u.status === 'deactivated';
              // Try to find the full user object for the avatar; fall back to a stub.
              const fullUser = allUsers.find((x) => x.id === u.id) ?? {
                initials: u.name.split(' ').map((n) => n[0]).join('').slice(0, 2),
                color: 'purple',
              };
              return (
                <tr key={u.id} style={isDeactivated ? { opacity: 0.45, filter: 'grayscale(0.5)' } : {}}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Avatar user={fullUser} size={32} />
                      <span style={{ fontWeight: 500, textDecoration: isDeactivated ? 'line-through' : 'none' }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text2)' }}>{u.dept}</td>
                  <td style={{ color: 'var(--text3)', fontSize: 12 }}>{u.email}</td>
                  <td>{u.conversationCount ?? 0}</td>
                  <td>
                    <span className="badge" style={{ ...(STATUS_STYLES[u.status] ?? STATUS_STYLES.active), borderRadius: 6, padding: '2px 8px', fontSize: 11, fontWeight: 600 }}>
                      {u.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <select
                        value={u.status}
                        onChange={(e) => handleStatusChange(u.id, e.target.value)}
                        disabled={isDeactivated}
                        style={{
                          ...(STATUS_STYLES[u.status] ?? STATUS_STYLES.active),
                          borderRadius    : 8,
                          padding         : '4px 10px',
                          fontSize        : 12,
                          fontWeight      : 500,
                          cursor          : isDeactivated ? 'not-allowed' : 'pointer',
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
                        {isDeactivated && <option value="deactivated">Deactivated</option>}
                      </select>
                      {u.status === 'flagged' && (
                        <button
                          onClick={() => handleStatusChange(u.id, 'deactivated')}
                          style={{
                            padding        : '4px 10px',
                            fontSize       : 11,
                            fontWeight     : 600,
                            border         : '1px solid rgba(239,68,68,0.5)',
                            borderRadius   : 8,
                            background     : 'rgba(239,68,68,0.1)',
                            color          : '#ef4444',
                            cursor         : 'pointer',
                            backdropFilter : 'blur(4px)',
                            whiteSpace     : 'nowrap',
                            transition     : 'background 0.15s',
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239,68,68,0.22)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; }}
                          title="Permanently deactivate this user"
                        >
                          Deactivate
                        </button>
                      )}
                      {isDeactivated && (
                        <button
                          onClick={() => handleStatusChange(u.id, 'active')}
                          style={{
                            padding        : '4px 10px',
                            fontSize       : 11,
                            fontWeight     : 600,
                            border         : '1px solid rgba(34,197,94,0.4)',
                            borderRadius   : 8,
                            background     : 'rgba(34,197,94,0.08)',
                            color          : '#22c55e',
                            cursor         : 'pointer',
                            backdropFilter : 'blur(4px)',
                            whiteSpace     : 'nowrap',
                            transition     : 'background 0.15s',
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(34,197,94,0.18)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(34,197,94,0.08)'; }}
                          title="Restore this user to active"
                        >
                          Restore
                        </button>
                      )}
                    </div>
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
