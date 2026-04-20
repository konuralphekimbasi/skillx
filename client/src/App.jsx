import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './App.css';

import Dashboard    from './pages/Dashboard';
import SearchPage   from './pages/SearchPage';
import MessagesPage from './pages/MessagesPage';
import ProfilePage  from './pages/ProfilePage';
import AdminPage    from './pages/AdminPage';
import Login        from './pages/Login';
import Avatar       from './components/Avatar';
import Toast        from './components/Toast';

import { NAV, USERS } from './data/mockData';

// Axios instance — attaches JWT to every request automatically
const api = axios.create({ baseURL: 'http://localhost:5000' });
api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

const PAGE_TITLES = {
  dashboard : 'Dashboard',
  search    : 'Discover Skills',
  messages  : 'Messages',
  profile   : 'My Profile',
  admin     : 'Admin Panel',
};

export default function App() {
  const [user,          setUser]          = useState(null);
  const [skills,        setSkills]        = useState([]);
  const [page,          setPage]          = useState('dashboard');
  const [toast,         setToast]         = useState(null);
  // Feature 1 — search
  const [search,        setSearch]        = useState('');
  // Feature 2 — dynamic peer profile
  const [selectedUser,  setSelectedUser]  = useState(null);
  // Features 4 & 5 — conversations managed in App so badge stays current
  const [conversations, setConversations] = useState([]);
  // Feature 3 — messages managed in App so they survive page switches
  const [messages,      setMessages]      = useState({});
  // Feature 5 — which conversation to open when switching to Messages
  const [activeConvId,  setActiveConvId]  = useState(null);

  // ── bootstrap ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const saved = localStorage.getItem('user');
    if (saved) {
      const u = JSON.parse(saved);
      setUser(u);
      fetchSkills();
      fetchConversations(u._id ?? u.id);
    }
  }, []);

  // ── data fetchers ──────────────────────────────────────────────────────────
  const fetchSkills = async () => {
    try {
      const { data } = await api.get('/api/skills');
      setSkills(data);
    } catch (err) {
      console.error('fetchSkills:', err);
    }
  };

  const fetchConversations = useCallback(async (userId) => {
    try {
      const { data } = await api.get(`/api/conversations/${userId}`);
      setConversations(data);
    } catch (err) {
      // Fallback to mock data when backend isn't ready yet
      const { CONVERSATIONS, MESSAGES } = await import('./data/mockData');
      setConversations(CONVERSATIONS);
      setMessages(MESSAGES);
    }
  }, []);

  const fetchMessages = useCallback(async (convId) => {
    try {
      const { data } = await api.get(`/api/messages/${convId}`);
      setMessages((prev) => ({ ...prev, [convId]: data }));
    } catch (err) {
      console.error('fetchMessages:', err);
    }
  }, []);

  // ── helpers ────────────────────────────────────────────────────────────────
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.reload();
  };

  // Feature 2 — view any peer's profile
  const handleViewProfile = (peerUser) => {
    setSelectedUser(peerUser);
    setPage('profile');
  };

  // Clear selectedUser when leaving the profile page
  const handleNavigate = (pageId) => {
    if (pageId !== 'profile') setSelectedUser(null);
    setPage(pageId);
  };

  // Feature 3 — persist skills to DB via PATCH
  const handleSaveSkills = async (updated) => {
    if (!user) return;
    const userId = user._id ?? user.id;
    try {
      const { data } = await api.patch(`/api/users/${userId}/skills`, {
        skillsTeach: updated.teach,
        skillsLearn: updated.learn,
      });
      // Keep localStorage in sync so the page title etc. stay accurate
      const updatedUser = { ...user, teach: data.skillsTeach, learn: data.skillsLearn };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      showToast('Skills saved!');
    } catch (err) {
      console.error('handleSaveSkills:', err);
      showToast('Could not save skills — changes are local only.');
    }
  };

  // Feature 3 — persist a sent message to DB
  const handleSendMessage = async (convId, text) => {
    const userId = user?._id ?? user?.id;
    const newMsg = {
      id       : Date.now(),
      from     : 'me',
      senderId : userId,
      text,
      time     : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    // Optimistic update
    setMessages((prev) => ({
      ...prev,
      [convId]: [...(prev[convId] ?? []), newMsg],
    }));

    // Update conversation preview
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId ? { ...c, lastMessage: text, time: 'Just now', unread: false } : c
      )
    );

    try {
      await api.post('/api/messages', {
        conversationId : convId,
        senderId       : userId,
        text,
      });
    } catch (err) {
      console.error('handleSendMessage persist:', err);
    }
  };

  // Feature 4 — mark conversation as read (clears badge)
  const handleMarkRead = (convId) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, unread: false } : c))
    );
    // Best-effort DB update
    api.patch(`/api/conversations/${convId}/read`).catch(() => {});
  };

  // Feature 5 — "Message" button on a SkillCard
  const handleMessageUser = (peerUser) => {
    const peerId = peerUser._id ?? peerUser.id;

    // Check if conversation already exists
    let conv = conversations.find((c) => {
      const cUserId = c.userId ?? c.peerId;
      return String(cUserId) === String(peerId);
    });

    if (!conv) {
      // Create a temporary conversation object (persisted when first message is sent)
      conv = {
        id          : `temp_${peerId}`,
        userId      : peerId,
        peerUser,                        // carry full object so MessagesPage can render it
        lastMessage : 'Start a conversation…',
        time        : 'now',
        unread      : false,
        isTemp      : true,
      };
      setConversations((prev) => [conv, ...prev]);
      setMessages((prev) => ({ ...prev, [conv.id]: [] }));
    }

    setActiveConvId(conv.id);
    setPage('messages');
  };

  // ── derived state ──────────────────────────────────────────────────────────

  // Feature 1 — filter users by the topbar search term
  const combinedUsers = [...skills, ...USERS].filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.dept?.toLowerCase().includes(q) ||
      u.teach?.some((s) => s.toLowerCase().includes(q)) ||
      u.learn?.some((s) => s.toLowerCase().includes(q))
    );
  });

  // Feature 4 — badge count driven by actual unread state
  const unreadCount = conversations.filter((c) => c.unread).length;

  const pageTitle =
    page === 'profile' && selectedUser
      ? `${selectedUser.name}'s Profile`
      : PAGE_TITLES[page];

  // ── render ─────────────────────────────────────────────────────────────────
  const renderPage = () => {
    if (!user) return null;

    switch (page) {
      case 'dashboard':
        return (
          <Dashboard
            users={combinedUsers}
            onNavigate={handleNavigate}
            onMessage={handleMessageUser}
            onViewProfile={handleViewProfile}
          />
        );

      case 'search':
        return (
          <SearchPage
            users={combinedUsers}
            onMessage={handleMessageUser}
            onViewProfile={handleViewProfile}
          />
        );

      case 'messages':
        return (
          <MessagesPage
            conversations={conversations}
            messages={messages}
            users={[...skills, ...USERS]}   // unfiltered — need all users for chat
            currentUser={user}
            initialActiveId={activeConvId}
            onSendMessage={handleSendMessage}
            onMarkRead={handleMarkRead}
            onViewProfile={handleViewProfile}
            onFetchMessages={fetchMessages}
          />
        );

      case 'profile':
        return (
          <ProfilePage
            user={selectedUser ?? user}
            isOwnProfile={!selectedUser}
            onToast={showToast}
            onSave={handleSaveSkills}
            onBack={selectedUser ? () => setPage('search') : null}
          />
        );

      case 'admin':
        return (
          <AdminPage
            users={[]}
            allUsers={[...skills, ...USERS]}
            onToast={showToast}
          />
        );

      default:
        return (
          <Dashboard
            users={combinedUsers}
            onNavigate={handleNavigate}
            onMessage={handleMessageUser}
            onViewProfile={handleViewProfile}
          />
        );
    }
  };

  return (
    <div className="app">
      {user ? (
        <>
          {/* ── SIDEBAR ── */}
          <div className="sidebar">
            <div className="logo-area">
              <div className="logo" onClick={() => handleNavigate('dashboard')}>
                <div className="logo-dot" />
                SkillX
              </div>
              <div className="logo-sub">Peer Skill Exchange</div>
            </div>

            <div className="nav">
              <div className="nav-label">Main</div>
              {NAV.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className={`nav-item ${page === item.id ? 'active' : ''}`}
                  onClick={() => handleNavigate(item.id)}
                >
                  <span style={{ fontSize: 16 }}>{item.icon}</span>
                  <span>{item.label}</span>
                  {/* Feature 4 — dynamic badge */}
                  {item.id === 'messages' && unreadCount > 0 && (
                    <span className="nav-badge">{unreadCount}</span>
                  )}
                </div>
              ))}

              <div className="nav-label">Account</div>
              {NAV.slice(3).map((item) => (
                <div
                  key={item.id}
                  className={`nav-item ${page === item.id ? 'active' : ''}`}
                  onClick={() => handleNavigate(item.id)}
                >
                  <span style={{ fontSize: 16 }}>{item.icon}</span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>

            <div
              className="sidebar-user"
              onClick={() => { setSelectedUser(null); setPage('profile'); }}
            >
              <Avatar
                user={{ initials: user.name?.charAt(0) ?? 'K', color: 'purple' }}
                size={36}
              />
              <div className="user-info">
                <div className="name">{user.name}</div>
                <div className="dept">{user.dept ?? 'Software Student'}</div>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); handleLogout(); }}
                style={{
                  marginLeft : 'auto',
                  background : 'none',
                  border     : 'none',
                  color      : 'var(--text3)',
                  cursor     : 'pointer',
                  fontSize   : '12px',
                }}
              >
                Logout
              </button>
            </div>
          </div>

          {/* ── MAIN ── */}
          <div className="main">
            <div className="topbar">
              <div className="page-title">{pageTitle}</div>
              {page !== 'messages' && (
                <div className="search-bar">
                  <span className="search-icon">🔍</span>
                  {/* Feature 1 — search input feeds combinedUsers filter above */}
                  <input
                    placeholder="Search skills, users…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              )}
            </div>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {renderPage()}
            </div>
          </div>
        </>
      ) : (
        <Login onLoginSuccess={(u) => { setUser(u); fetchSkills(); fetchConversations(u._id ?? u.id); }} />
      )}

      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
