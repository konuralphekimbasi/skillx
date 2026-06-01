// Two-panel messaging UI — conversation list on the left, real-time chat and meeting scheduler on the right.
import { useState, useEffect, useRef } from 'react';
import Avatar from '../components/Avatar';

function getInitials(name) {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length > 1) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return parts[0].substring(0, 2).toUpperCase();
}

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
  onUpdateMeetingStatus,
}) {
  const firstId = initialActiveId ?? conversations[0]?.id ?? null;
  const [activeId,      setActiveId]      = useState(firstId);
  // pendingMsgs holds optimistically rendered messages until the server response arrives and replaces them.
  const [pendingMsgs,   setPendingMsgs]   = useState({});
  const [text,          setText]          = useState('');
  const [showScheduler, setShowScheduler] = useState(false);
  const [meetingDate,   setMeetingDate]   = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    if (initialActiveId) setActiveId(initialActiveId);
  }, [initialActiveId]);

  useEffect(() => {
    if (!activeId && conversations.length > 0) setActiveId(conversations[0].id);
  }, [conversations]);

  useEffect(() => {
    if (!activeId) return;
    setPendingMsgs((prev) => {
      if (!prev[activeId]?.length) return prev;
      return { ...prev, [activeId]: [] };
    });
  }, [messagesProp]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messagesProp, pendingMsgs, activeId]);

  useEffect(() => {
    if (!activeId) return;
    onFetchMessages?.(activeId);
    onMarkRead?.(activeId);
  }, [activeId]);

  function resolveUser(conv) {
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
      type : 'text',
      time : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setPendingMsgs((prev) => ({ ...prev, [activeId]: [...(prev[activeId] ?? []), newMsg] }));
    onSendMessage?.(activeId, text.trim());
    setText('');
  }

  // Sends a meeting_proposal message type with the selected datetime; receiver sees Accept/Decline buttons.
  function handleSendProposal() {
    if (!meetingDate || activeId === null) return;
    const newMsg = {
      id            : `pending_${Date.now()}`,
      from          : 'me',
      text          : '',
      type          : 'meeting_proposal',
      meetingDate,
      meetingStatus : 'pending',
      time          : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setPendingMsgs((prev) => ({ ...prev, [activeId]: [...(prev[activeId] ?? []), newMsg] }));
    onSendMessage?.(activeId, '', { type: 'meeting_proposal', meetingDate });
    setMeetingDate('');
    setShowScheduler(false);
  }

  const activeConv   = conversations.find((c) => c.id === activeId);
  const peer         = activeConv ? resolveUser(activeConv) : null;
  const chatMessages = [
    ...(messagesProp[activeId] ?? []),
    ...(pendingMsgs[activeId]  ?? []),
  ];

  const myId = String(currentUser?._id ?? currentUser?.id ?? '');

  return (
    <div className="messages-view">

      {/* Conversation list */}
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

      {/* Chat area */}
      {peer ? (
        <div className="chat-area">

          {/* Header */}
          <div className="chat-header">
            <div
              onClick={() => onViewProfile?.(peer)}
              style={{ cursor: 'pointer' }}
              title={`View ${peer.name}'s profile`}
            >
              <Avatar user={{ ...peer, initials: getInitials(peer?.name), color: peer?.avatarColor || 'purple' }} size={40} />
            </div>

            <div>
              <div style={{ fontWeight: 500, cursor: 'pointer' }} onClick={() => onViewProfile?.(peer)}>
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
              const isMe   = m.from === 'me' || String(m.senderId) === myId;
              const sender = isMe ? currentUser : users.find((u) => String(u._id ?? u.id) === String(m.from ?? m.senderId));

              if (m.type === 'meeting_proposal') {
                const isPending  = !m.meetingStatus || m.meetingStatus === 'pending';
                const canRespond = !isMe && isPending && !String(m.id).startsWith('pending_');
                const dateLabel  = m.meetingDate
                  ? new Date(m.meetingDate).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                  : '—';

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
                      <div style={{
                        background    : 'rgba(99,102,241,0.1)',
                        border        : '1px solid rgba(99,102,241,0.3)',
                        borderRadius  : 12,
                        padding       : '12px 16px',
                        backdropFilter: 'blur(8px)',
                        minWidth      : 220,
                        maxWidth      : 320,
                      }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text1)', marginBottom: 4 }}>
                          📅 Meeting Proposal
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 8 }}>
                          {dateLabel}
                        </div>
                        {m.meetingStatus === 'accepted' && (
                          <div style={{ fontSize: 11, fontWeight: 600, color: '#22c55e' }}>✅ Accepted</div>
                        )}
                        {m.meetingStatus === 'declined' && (
                          <div style={{ fontSize: 11, fontWeight: 600, color: '#ef4444' }}>❌ Declined</div>
                        )}
                        {isPending && !canRespond && (
                          <div style={{ fontSize: 11, color: '#fbbf24', fontWeight: 600 }}>⏳ Pending</div>
                        )}
                        {canRespond && (
                          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                            <button
                              onClick={() => onUpdateMeetingStatus?.(String(m.id ?? m._id), activeId, 'accepted')}
                              style={{
                                padding      : '4px 12px', fontSize: 11, fontWeight: 600,
                                border       : '1px solid rgba(34,197,94,0.4)', borderRadius: 8,
                                background   : 'rgba(34,197,94,0.1)', color: '#22c55e',
                                cursor       : 'pointer', backdropFilter: 'blur(4px)',
                              }}
                            >Accept</button>
                            <button
                              onClick={() => onUpdateMeetingStatus?.(String(m.id ?? m._id), activeId, 'declined')}
                              style={{
                                padding      : '4px 12px', fontSize: 11, fontWeight: 600,
                                border       : '1px solid rgba(239,68,68,0.4)', borderRadius: 8,
                                background   : 'rgba(239,68,68,0.08)', color: '#ef4444',
                                cursor       : 'pointer', backdropFilter: 'blur(4px)',
                              }}
                            >Decline</button>
                          </div>
                        )}
                      </div>
                      <div className="msg-time">
                        {m.time}
                        {isMe && <span style={{ marginLeft: 4, color: 'var(--accent2)', fontSize: 10 }} title="Sent">✓</span>}
                      </div>
                    </div>
                  </div>
                );
              }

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
                      {isMe && <span style={{ marginLeft: 4, color: 'var(--accent2)', fontSize: 10 }} title="Sent">✓</span>}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>

          {/* Scheduler panel */}
          {showScheduler && (
            <div style={{
              display      : 'flex',
              alignItems   : 'center',
              gap          : 8,
              padding      : '10px 16px',
              borderTop    : '1px solid var(--border)',
              background   : 'rgba(99,102,241,0.05)',
            }}>
              <input
                type="datetime-local"
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
                style={{
                  flex        : 1,
                  background  : 'rgba(255,255,255,0.05)',
                  border      : '1px solid var(--border)',
                  borderRadius: 8,
                  padding     : '6px 10px',
                  fontSize    : 13,
                  color       : 'var(--text1)',
                  colorScheme : 'dark',
                }}
              />
              <button
                onClick={handleSendProposal}
                disabled={!meetingDate}
                style={{
                  padding      : '6px 14px',
                  fontSize     : 12,
                  fontWeight   : 600,
                  border       : '1px solid rgba(99,102,241,0.5)',
                  borderRadius : 8,
                  background   : 'rgba(99,102,241,0.15)',
                  color        : '#818cf8',
                  cursor       : meetingDate ? 'pointer' : 'not-allowed',
                  opacity      : meetingDate ? 1 : 0.5,
                  backdropFilter: 'blur(4px)',
                  whiteSpace   : 'nowrap',
                }}
              >
                Send Proposal
              </button>
            </div>
          )}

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
            <button
              onClick={() => setShowScheduler((v) => !v)}
              aria-label="Schedule meeting"
              title="Propose a meeting time"
              style={{
                display        : 'flex',
                alignItems     : 'center',
                justifyContent : 'center',
                width          : 40,
                height         : 40,
                flexShrink     : 0,
                border         : `1px solid ${showScheduler ? 'rgba(99,102,241,0.6)' : 'var(--border)'}`,
                borderRadius   : 10,
                background     : showScheduler ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.04)',
                color          : showScheduler ? '#818cf8' : 'var(--text3)',
                cursor         : 'pointer',
                backdropFilter : 'blur(4px)',
                transition     : 'background 0.15s, border-color 0.15s',
              }}
            >
              <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </button>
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
