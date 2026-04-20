// src/pages/MessagesPage.jsx
import { useState, useEffect, useRef } from 'react';
import Avatar from '../components/Avatar';

/**
 * MessagesPage
 *
 * Props:
 *   conversations – array of { id, userId, lastMessage, time, unread }
 *   messages      – object keyed by conversation id: { [convId]: Message[] }
 *                   Message shape: { id, from ('me' | userId), text, time }
 *   users         – full user list used to resolve userId → user object
 *   currentUser   – the logged-in user object
 *   onSendMessage – (conversationId: number, text: string) => void
 *                   Called when the user sends a message. In a real app, wire
 *                   this to your Socket.io emit or REST call, then update state
 *                   in the parent (or via a global store / context).
 */
export default function MessagesPage({
  conversations = [],
  messages: messagesProp = {},
  users = [],
  currentUser,
  onSendMessage,
}) {
  const [activeId, setActiveId] = useState(conversations[0]?.id ?? null);
  // Local message state so optimistic updates work without waiting for the server.
  const [localMessages, setLocalMessages] = useState(messagesProp);
  const [text, setText] = useState('');
  const endRef = useRef(null);

  // Scroll to bottom whenever the active conversation or its messages change.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [localMessages, activeId]);

  // Keep local messages in sync if the parent refreshes the prop (e.g. after
  // receiving a socket event).
  useEffect(() => {
    setLocalMessages(messagesProp);
  }, [messagesProp]);

  function handleSend() {
    if (!text.trim() || activeId === null) return;

    const newMsg = { id: Date.now(), from: 'me', text: text.trim(), time: 'Just now' };

    // Optimistic update
    setLocalMessages((prev) => ({
      ...prev,
      [activeId]: [...(prev[activeId] ?? []), newMsg],
    }));

    // Notify parent so it can persist / emit via socket
    onSendMessage?.(activeId, text.trim());
    setText('');
  }

  const activeConv = conversations.find((c) => c.id === activeId);
  const peer = activeConv ? users.find((u) => u.id === activeConv.userId) : null;
  const chatMessages = localMessages[activeId] ?? [];

  return (
    <div className="messages-view">
      {/* ── Conversation list ── */}
      <div className="msg-sidebar">
        <div className="msg-sidebar-header">Messages</div>

        {conversations.map((conv) => {
          const convUser = users.find((u) => u.id === conv.userId);
          if (!convUser) return null;
          return (
            <div
              key={conv.id}
              className={`conversation ${conv.id === activeId ? 'active' : ''}`}
              onClick={() => setActiveId(conv.id)}
            >
              <Avatar user={convUser} size={40} />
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
      </div>

      {/* ── Chat area ── */}
      {peer ? (
        <div className="chat-area">
          {/* Header */}
          <div className="chat-header">
            <Avatar user={peer} size={40} />
            <div>
              <div style={{ fontWeight: 500 }}>{peer.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text3)' }}>{peer.dept}</div>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 10 }}>
              <div className="tags">
                {peer.teach.slice(0, 2).map((s) => (
                  <span key={s} className="tag tag-teach" style={{ fontSize: 10 }}>{s}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="chat-messages">
            {chatMessages.map((m) => {
              const isMe = m.from === 'me';
              const sender = isMe ? currentUser : users.find((u) => u.id === m.from);
              return (
                <div key={m.id} className={`msg ${isMe ? 'me' : ''}`}>
                  {!isMe && sender && <Avatar user={sender} size={32} />}
                  <div>
                    <div className="msg-bubble">{m.text}</div>
                    <div className="msg-time">{m.time}</div>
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
              placeholder="Type a message…"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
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
