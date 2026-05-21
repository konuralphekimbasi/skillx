// src/pages/MessagesPage.jsx
import { useState, useEffect, useRef } from 'react';
import Avatar from '../components/Avatar';

// ── AKILLI BAŞ HARF BULUCU ──
function getInitials(name) {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length > 1) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return parts[0].substring(0, 2).toUpperCase();
}

/**
 * MessagesPage
 *
 * Props:
 * conversations    – [{ id, userId, lastMessage, time, unread, peerUser? }]
 * messages         – { [convId]: Message[] }
 * users            – full user list for resolving userId → user object
 * currentUser      – logged-in user object
 * initialActiveId  – pre-select this conv when the page mounts (Feature 5)
 * onSendMessage    – (convId, text) => void
 * onMarkRead       – (convId) => void          (Feature 4)
 * onViewProfile    – (userObj) => void          (Feature 2)
 * onFetchMessages  – (convId) => void           (Feature 3 — load from DB)
 */
export default function MessagesPage({
  conversations        = [],
  messages             : messagesProp = {},
  users                = [],
  currentUser,
  initialActiveId      = null,
  onSendMessage,
  onMarkRead,
  onViewProfile,
  onFetchMessages,
  onDeleteConversation,
}) {
  const firstId = initialActiveId ?? conversations[0]?.id ?? null;
  const [activeId,    setActiveId]    = useState(firstId);
  const [pendingMsgs, setPendingMsgs] = useState({});
  const [text,        setText]        = useState('');
  const endRef = useRef(null);

  // When App passes a new initialActiveId (e.g. from "Message" button), honour it.
  useEffect(() => {
    if (initialActiveId) setActiveId(initialActiveId);
  }, [initialActiveId]);

  // After a page refresh, conversations load asynchronously. Once they arrive,
  // auto-select the first one if nothing is already selected so messages are fetched.
  useEffect(() => {
    if (!activeId && conversations.length > 0) {
      setActiveId(conversations[0].id);
    }
  }, [conversations]);

  // When confirmed messages arrive from the parent (DB fetch or socket update),
  // discard any optimistic pending messages for that conversation — the server
  // version is now the source of truth.
  useEffect(() => {
    if (!activeId) return;
    setPendingMsgs((prev) => {
      if (!prev[activeId]?.length) return prev;
      return { ...prev, [activeId]: [] };
    });
  }, [messagesProp]);

  // Auto-scroll to latest message
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messagesProp, pendingMsgs, activeId]);

  // Feature 3 — fetch messages from DB when switching conversation
  // Feature 4 — mark conversation as read when it becomes active
  useEffect(() => {
    if (!activeId) return;
    onFetchMessages?.(activeId);
    onMarkRead?.(activeId);
  }, [activeId]);

  // ── helpers ────────────────────────────────────────────────────────────────

  function resolveUser(conv) {
    // peerUser is now embedded by the backend; temp_ convs set it via Feature 5
    if (conv.peerUser) return conv.peerUser;
    const peerId = String(conv.userId ?? conv.peerId ?? '');
    if (!peerId) return null;
    return users.find((u) => String(u._id ?? u.id) === peerId) ?? null;
  }

  function handleSend() {
    if (!text.trim() || activeId === null) return;
    const newMsg = {
      id   : `pending_${Date.now()}`,
      from : 'me',
      text : text.trim(),
      time : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setPendingMsgs((prev) => ({
      ...prev,
      [activeId]: [...(prev[activeId] ?? []), newMsg],
    }));
    onSendMessage?.(activeId, text.trim());
    setText('');
  }

  const activeConv   = conversations.find((c) => c.id === activeId);
  const peer         = activeConv ? resolveUser(activeConv) : null;
  // Render confirmed messages directly from parent prop (always up-to-date with
  // socket events) plus any optimistic outbound messages not yet confirmed.
  const chatMessages = [
    ...(messagesProp[activeId] ?? []),
    ...(pendingMsgs[activeId]  ?? []),
  ];

  return (
    <div className="messages-view">

      {/* ── Conversation list ── */}
      <div className="msg-sidebar">
        <div className="msg-sidebar-header">Messages</div>

        {conversations.map((conv) => {
          const convUser = resolveUser(conv);
          if (!convUser) return null;
          return (
            <div
              key={conv.id}
              className={`conversation ${conv.id === activeId ? 'active' : ''}`}
              onClick={() => setActiveId(conv.id)}
            >
              {/* Feature 2 — avatar in sidebar is clickable */}
              <div
                onClick={(e) => { e.stopPropagation(); onViewProfile?.(convUser); }}
                style={{ cursor: 'pointer', flexShrink: 0 }}
                title={`View ${convUser.name}'s profile`}
              >
                <Avatar user={{ ...convUser, initials: getInitials(convUser?.name), color: convUser?.avatarColor || 'purple' }} size={40} />
              </div>

              <div className="conv-info">
                <div className="conv-name">{convUser.name}</div>
                <div className="conv-preview">{conv.lastMessage}</div>
              </div>
              <div className="conv-meta">
                <div className="conv-time">{conv.time}</div>
                {/* Feature 4 — unread dot driven by live state */}
                {conv.unread && <div className="unread-dot" />}
              </div>
            </div>
          );
        })}

        {conversations.length === 0 && (
          <div className="empty" style={{ padding: '40px 20px' }}>
            <div className="empty-icon">💬</div>
            <div className="empty-title">No conversations yet</div>
            <div className="empty-sub">Message a peer from Search to get started</div>
          </div>
        )}
      </div>

      {/* ── Chat area ── */}
      {peer ? (
        <div className="chat-area">

          {/* Header */}
          <div className="chat-header">
            {/* Feature 2 — avatar in header is clickable */}
            <div
              onClick={() => onViewProfile?.(peer)}
              style={{ cursor: 'pointer' }}
              title={`View ${peer.name}'s profile`}
            >
              <Avatar user={{ ...peer, initials: getInitials(peer?.name), color: peer?.avatarColor || 'purple' }} size={40} />
            </div>

            <div>
              <div
                style={{ fontWeight: 500, cursor: 'pointer' }}
                onClick={() => onViewProfile?.(peer)}
              >
                {peer.name}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text3)' }}>{peer.dept}</div>
            </div>

            <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center' }}>
              {(peer.teach ?? []).slice(0, 2).map((s) => (
                <span key={s} className="tag tag-teach" style={{ fontSize: 10 }}>{s}</span>
              ))}
              <button
                className="btn btn-outline"
                style={{ padding: '5px 12px', fontSize: 12, flex: 'none' }}
                onClick={() => onViewProfile?.(peer)}
              >
                View Profile
              </button>
              <button
                style={{
                  display        : 'flex',
                  alignItems     : 'center',
                  gap            : 5,
                  padding        : '5px 12px',
                  fontSize       : 12,
                  flex           : 'none',
                  border         : '1px solid rgba(239,68,68,0.4)',
                  borderRadius   : 8,
                  background     : 'rgba(239,68,68,0.08)',
                  color          : '#ef4444',
                  cursor         : 'pointer',
                  backdropFilter : 'blur(4px)',
                  transition     : 'background 0.15s, border-color 0.15s',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239,68,68,0.18)'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.7)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.4)'; }}
                onClick={() => {
                  if (window.confirm('Are you sure you want to permanently delete this chat for both users?')) {
                    onDeleteConversation?.(activeId);
                  }
                }}
                aria-label="Delete conversation"
              >
                <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6M14 11v6" />
                  <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                </svg>
                Delete Chat
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="chat-messages">
            {chatMessages.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text3)', fontSize: 13, margin: 'auto' }}>
                Say hello to {peer.name}! 👋
              </div>
            )}
            {chatMessages.map((m) => {
              const isMe   = m.from === 'me' || String(m.senderId) === String(currentUser?._id ?? currentUser?.id);
              const sender = isMe ? currentUser : users.find((u) => String(u._id ?? u.id) === String(m.from ?? m.senderId));
              return (
                <div key={m.id} className={`msg ${isMe ? 'me' : ''}`}>
                  {!isMe && sender && (
                    <div
                      onClick={() => onViewProfile?.(sender)}
                      style={{ cursor: 'pointer', flexShrink: 0 }}
                      title={`View ${sender.name}'s profile`}
                    >
                      <Avatar user={{ ...sender, initials: getInitials(sender?.name), color: sender?.avatarColor || 'purple' }} size={32} />
                    </div>
                  )}
                  <div>
                    <div className="msg-bubble">{m.text}</div>
                    <div className="msg-time">
                      {m.time}
                      {isMe && (
                        <span style={{ marginLeft: 4, color: 'var(--accent2)', fontSize: 10 }} title="Sent">✓</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <div className="chat-input-area">
            <textarea
              className="chat-input"
              placeholder="Type a message… (Enter to send)"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
              }}
            />
            <button className="send-btn" onClick={handleSend} aria-label="Send message">
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <line x1={22} y1={2} x2={11} y2={13} />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      ) : (
        <div className="empty" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div className="empty-icon">💬</div>
          <div className="empty-title">Select a conversation</div>
          <div className="empty-sub">Choose a contact from the left to start chatting</div>
        </div>
      )}
    </div>
  );
}