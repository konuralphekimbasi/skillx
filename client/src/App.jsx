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

// ── Axios instance ────────────────────────────────────────────────────────────
// Intercept every request and attach the JWT from localStorage automatically.
// This is why individual callers never need to set Authorization headers manually.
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
  const [search,        setSearch]        = useState('');
  const [selectedUser,  setSelectedUser]  = useState(null);
  const [conversations, setConversations] = useState([]);
  const [messages,      setMessages]      = useState({});
  const [activeConvId,  setActiveConvId]  = useState(null);

  // ── Bootstrap ─────────────────────────────────────────────────────────────
  // On every page load:
  //   1. Read userId from localStorage (fast, no flash)
  //   2. Hit GET /api/users/:id to pull the freshest document from MongoDB
  //   3. Replace stale localStorage with the live data
  //   4. Fetch conversations in parallel
  // If the API is unreachable we fall back to the cached localStorage value.
  useEffect(() => {
    const bootstrap = async () => {
      const savedRaw = localStorage.getItem('user');
      const token    = localStorage.getItem('token');
      if (!savedRaw || !token) return;

      const saved  = JSON.parse(savedRaw);
      const userId = saved._id ?? saved.id;

      try {
        // FIX: was /api/users/:id but messages.js was mounted at /api/messages
        // so the actual URL was /api/messages/users/:id  → 404.
        // Now messages.js is mounted at /api → correct URL is /api/users/:id
        const { data: freshUser } = await api.get(`/api/users/${userId}`);

        // Normalise: keep both naming conventions so ProfilePage works
        // whether it reads user.teach or user.skillsTeach
        const normalised = normaliseUser(freshUser);
        setUser(normalised);
        localStorage.setItem('user', JSON.stringify(normalised));
      } catch (err) {
        console.error('Bootstrap user fetch failed, using cached data:', err.message);
        setUser(normaliseUser(saved));
      }

      // Run these in parallel — neither blocks the other
      fetchSkills();
      fetchConversations(userId);
    };

    bootstrap();
  }, []);                            // empty deps → runs once on mount only

  // ── Helpers ───────────────────────────────────────────────────────────────

  // Ensures the user object always has BOTH field name conventions:
  //   teach  / learn          ← what ProfilePage / SkillCard read
  //   skillsTeach / skillsLearn ← what the DB stores
  function normaliseUser(u) {
    if (!u) return u;
    return {
      ...u,
      id          : u._id ?? u.id,
      teach       : u.teach       ?? u.skillsTeach ?? [],
      learn       : u.learn       ?? u.skillsLearn ?? [],
      skillsTeach : u.skillsTeach ?? u.teach       ?? [],
      skillsLearn : u.skillsLearn ?? u.learn       ?? [],
    };
  }

  // ── Data fetchers ─────────────────────────────────────────────────────────
  const fetchSkills = async () => {
    try {
      const { data } = await api.get('/api/skills');
      setSkills(data);
    } catch (err) {
      console.error('fetchSkills:', err.message);
    }
  };

  const fetchConversations = useCallback(async (userId) => {
    try {
      // FIX: was /api/conversations/:userId but registered as
      // /api/messages/conversations/:userId → 404.
      // Now resolves correctly to /api/conversations/:userId.
      const { data } = await api.get(`/api/conversations/${userId}`);
      setConversations(data);
    } catch (err) {
      console.error('fetchConversations failed:', err.message);
      // No fallback to mockData — show empty list; user can start new convs
    }
  }, []);

  const fetchMessages = useCallback(async (convId) => {
    if (!convId || String(convId).startsWith('temp_')) return;
    try {
      // FIX: was registered as /api/messages/messages/:id (double segment) → 404.
      // Now correctly /api/messages/:id.
      const { data } = await api.get(`/api/messages/${convId}`);
      setMessages((prev) => ({ ...prev, [convId]: data }));
    } catch (err) {
      console.error('fetchMessages:', err.message);
    }
  }, []);

  // ── Toast ─────────────────────────────────────────────────────────────────
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // ── Auth ──────────────────────────────────────────────────────────────────
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.reload();
  };

  // ── Navigation ────────────────────────────────────────────────────────────
  const handleViewProfile = (peerUser) => {
    setSelectedUser(peerUser);
    setPage('profile');
  };

  const handleNavigate = (pageId) => {
    if (pageId !== 'profile') setSelectedUser(null);
    setPage(pageId);
  };

  // ── Skills persistence (PATCH) ────────────────────────────────────────────
  // FIX 1 — was hitting /api/users/:id/skills but that registered as
  //         /api/messages/users/:id/skills → 404.
  //         Now resolves to /api/users/:id/skills correctly.
  //
  // FIX 2 — duplicate route in messages.js (lines 175 & 223) removed.
  //         Only the version with the ownership check survives.
  //
  // FIX 3 — response is normalised so both teach/skillsTeach stay in sync.
  const handleSaveSkills = async (updated) => {
    if (!user) return;
    const userId = user._id ?? user.id;

    try {
      const { data } = await api.patch(`/api/users/${userId}/skills`, {
        skillsTeach : updated.teach,   // DB field name
        skillsLearn : updated.learn,   // DB field name
      });
      // data is the raw Mongoose document: { skillsTeach, skillsLearn, ... }
      const updatedUser = normaliseUser(data);
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      showToast('Skills saved!');
    } catch (err) {
      console.error('handleSaveSkills:', err.message);
      showToast('Could not save — changes are local only.');
    }
  };

  // ── Messaging ─────────────────────────────────────────────────────────────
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
    setConversations((prev) =>
      prev.map((c) => c.id === convId ? { ...c, lastMessage: text, time: 'Just now', unread: false } : c)
    );

    try {
      // FIX: was registered as /api/messages/messages → 404.
      // Now correctly /api/messages.
      const { data: saved } = await api.post('/api/messages', {
        conversationId : convId,
        senderId       : userId,
        text,
      });

      // If the conversation was temporary, replace the temp_ key with the real DB id
      if (String(convId).startsWith('temp_') && saved.conversationId) {
        const realId = String(saved.conversationId);
        setMessages((prev) => {
          const msgs = prev[convId] ?? [];
          const next = { ...prev, [realId]: msgs };
          delete next[convId];
          return next;
        });
        setConversations((prev) =>
          prev.map((c) => c.id === convId ? { ...c, id: realId, isTemp: false } : c)
        );
        setActiveConvId(realId);
      }
    } catch (err) {
      console.error('handleSendMessage persist:', err.message);
    }
  };

  const handleMarkRead = (convId) => {
    // 1. KORUMA: Eğer ID 'temp_' ile başlıyorsa, DB'de karşılığı yoktur. 
  // İsteği göndermeden burada durdur.
  if (convId.toString().startsWith('temp_')) {
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, unread: false } : c))
    );
    return; // Backend'e gitme, sadece ekranda (state) okundu yap.
  }

  // 2. Eğer gerçek bir MongoDB ID'si ise normal akışa devam et
  setConversations((prev) =>
    prev.map((c) => (c.id === convId ? { ...c, unread: false } : c))
  );

  api.patch(`/api/conversations/${convId}/read`).catch((err) => {
    console.error("Mark read error:", err);
  });
    setConversations((prev) =>
      prev.map((c) => c.id === convId ? { ...c, unread: false } : c)
    );
    // FIX: was /api/conversations/:id/read → registered as
    // /api/messages/conversations/:id/read → 404.
    // Now resolves correctly.
    api.patch(`/api/conversations/${convId}/read`).catch(() => {});
  };

  const handleMessageUser = (peerUser) => {
    const peerId = peerUser._id ?? peerUser.id;
    let conv = conversations.find((c) =>
      String(c.userId ?? c.peerId) === String(peerId)
    );

    if (!conv) {
      conv = {
        id          : `temp_${peerId}`,
        userId      : peerId,
        peerUser,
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

  // ── Derived state ─────────────────────────────────────────────────────────
  const combinedUsers = [...skills, ...USERS].filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.dept?.toLowerCase().includes(q) ||
      (u.teach ?? u.skillsTeach ?? []).some((s) => s.toLowerCase().includes(q)) ||
      (u.learn ?? u.skillsLearn ?? []).some((s) => s.toLowerCase().includes(q))
    );
  });

  const unreadCount = conversations.filter((c) => c.unread).length;

  const pageTitle =
    page === 'profile' && selectedUser
      ? `${selectedUser.name}'s Profile`
      : PAGE_TITLES[page];

  // ── Page renderer ─────────────────────────────────────────────────────────
  const renderPage = () => {
    if (!user) return null;
    switch (page) {
      case 'dashboard':
        return <Dashboard users={combinedUsers} onNavigate={handleNavigate} onMessage={handleMessageUser} onViewProfile={handleViewProfile} />;
      case 'search':
        return <SearchPage users={combinedUsers} onMessage={handleMessageUser} onViewProfile={handleViewProfile} />;
      case 'messages':
        return (
          <MessagesPage
            conversations={conversations}
            messages={messages}
            users={[...skills, ...USERS]}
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
        return <AdminPage users={[]} allUsers={[...skills, ...USERS]} onToast={showToast} />;
      default:
        return <Dashboard users={combinedUsers} onNavigate={handleNavigate} onMessage={handleMessageUser} onViewProfile={handleViewProfile} />;
    }
  };

  // ── JSX ───────────────────────────────────────────────────────────────────
  return (
    <div className="app">
      {user ? (
        <>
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
                user={{ initials: user.name?.charAt(0) ?? 'K', color: user.avatarColor || 'purple' }}
                size={36}
              />
              <div className="user-info">
                <div className="name">{user.name}</div>
                <div className="dept">{user.dept || 'Software Student'}</div>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); handleLogout(); }}
                style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: '12px' }}
              >
                Logout
              </button>
            </div>
          </div>

          <div className="main">
            <div className="topbar">
              <div className="page-title">{pageTitle}</div>
              {page !== 'messages' && (
                <div className="search-bar">
                  <span className="search-icon">🔍</span>
                  <input
                    placeholder="Search skills, users…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              )}
            </div>
            <div style={{ flex: 1, overflowY: 'auto' }}>{renderPage()}</div>
          </div>
        </>
      ) : (
        <Login
          onLoginSuccess={(u) => {
            const normalised = normaliseUser(u);
            setUser(normalised);
            fetchSkills();
            fetchConversations(normalised._id ?? normalised.id);
          }}
        />
      )}
      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
