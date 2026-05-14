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

import { NAV, USERS, ADMIN_USERS } from './data/mockData';

// ── Axios instance — JWT attached automatically ───────────────────────────────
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

// ── Task 1 helper: is the user an admin? ─────────────────────────────────────
// Checks the 'role' field returned by the backend JWT payload / user document.
const isAdmin = (u) => u?.role === 'admin';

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
  const [reviewsMap,    setReviewsMap]    = useState({});

  // ── Bootstrap ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const bootstrap = async () => {
      const savedRaw = localStorage.getItem('user');
      const token    = localStorage.getItem('token');
      if (!savedRaw || !token) return;

      const saved  = JSON.parse(savedRaw);
      const userId = saved._id ?? saved.id;

      try {
        const { data: freshUser } = await api.get(`/api/users/${userId}`);
        const normalised = normaliseUser(freshUser);
        setUser(normalised);
        localStorage.setItem('user', JSON.stringify(normalised));
      } catch (err) {
        console.error('Bootstrap user fetch failed, using cached data:', err.message);
        setUser(normaliseUser(saved));
      }

      fetchSkills();
      fetchConversations(userId);
    };
    bootstrap();
  }, []);

  // ── Helpers ───────────────────────────────────────────────────────────────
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
      const { data } = await api.get(`/api/conversations/${userId}`);
      setConversations(data);
    } catch (err) {
      console.error('fetchConversations failed:', err.message);
    }
  }, []);

  // Task 2 — fetchMessages is called every time a conversation is opened
  // (triggered by the activeId useEffect in MessagesPage).
  // temp_ IDs are skipped — nothing persisted yet.
  const fetchMessages = useCallback(async (convId) => {
    if (!convId || String(convId).startsWith('temp_')) return;
    try {
      const { data } = await api.get(`/api/messages/${convId}`);
      setMessages((prev) => ({ ...prev, [convId]: data }));
    } catch (err) {
      console.error('fetchMessages:', err.message);
    }
  }, []);

  const fetchReviews = useCallback(async (userId) => {
    if (!userId) return;
    try {
      const { data } = await api.get(`/api/reviews/${userId}`);
      setReviewsMap((prev) => ({ ...prev, [String(userId)]: data }));
    } catch (err) {
      console.error('fetchReviews:', err.message);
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
    fetchReviews(peerUser._id ?? peerUser.id);
  };

  // Task 1 — handleNavigate guards the admin page:
  // if a non-admin somehow calls setPage('admin'), redirect to dashboard.
  const handleNavigate = (pageId) => {
    if (pageId === 'admin' && !isAdmin(user)) {
      showToast('Access denied — Admin only.');
      return;
    }
    if (pageId !== 'profile') setSelectedUser(null);
    setPage(pageId);
  };

  // ── Skills persistence ────────────────────────────────────────────────────
  const handleSaveSkills = async (updated) => {
    if (!user) return;
    const userId = user._id ?? user.id;
    try {
      const { data } = await api.patch(`/api/users/${userId}/skills`, {
        skillsTeach : updated.teach,
        skillsLearn : updated.learn,
      });
      const updatedUser = normaliseUser(data);
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      showToast('Skills saved!');
    } catch (err) {
      console.error('handleSaveSkills:', err.message);
      showToast('Could not save — changes are local only.');
    }
  };

  const handleSaveProfile = async (updated) => {
    if (!user) return;
    const userId = user._id ?? user.id;
    try {
      const { data } = await api.patch(`/api/users/${userId}/profile`, {
        bio  : updated.bio,
        dept : updated.dept,
      });
      const updatedUser = normaliseUser(data);
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      showToast('Profile updated!');
    } catch (err) {
      console.error('handleSaveProfile:', err.message);
      showToast('Could not save profile — try again.');
    }
  };

  const handleSubmitReview = async ({ targetUserId, rating, comment }) => {
    const reviewerId = user?._id ?? user?.id;
    try {
      const { data } = await api.post('/api/reviews', { reviewerId, targetUserId, rating, comment });
      await fetchReviews(targetUserId);
      showToast('Review submitted!');
      return data;
    } catch (err) {
      const msg = err.response?.data?.message ?? 'Could not submit review.';
      showToast(msg);
      throw err;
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

    setMessages((prev) => ({ ...prev, [convId]: [...(prev[convId] ?? []), newMsg] }));
    setConversations((prev) =>
      prev.map((c) => c.id === convId ? { ...c, lastMessage: text, time: 'Just now', unread: false } : c)
    );

    try {
      const { data: saved } = await api.post('/api/messages', {
        conversationId : convId,
        senderId       : userId,
        text,
      });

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
    setConversations((prev) =>
      prev.map((c) => c.id === convId ? { ...c, unread: false } : c)
    );
    // Guard: temp_ IDs are not valid ObjectIds — skip the DB call
    if (String(convId).startsWith('temp_')) return;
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
  // Task 3 & 4: exclude the admin user (id:0 / role:'admin') from the peer grid.
  const combinedUsers = [...skills, ...USERS]
    .filter((u) => u.role !== 'admin')          // admins never shown as peers
    .filter((u) => {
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

    // Task 1 — server-side guard: if a non-admin lands on /admin (e.g. via
    // direct state manipulation), redirect them to dashboard immediately.
    if (page === 'admin' && !isAdmin(user)) {
      return (
        <div className="content">
          <div className="empty">
            <div className="empty-icon">🔒</div>
            <div className="empty-title">Access Denied</div>
            <div className="empty-sub">
              You need administrator privileges to view this page.
            </div>
            <button
              className="btn btn-primary"
              style={{ marginTop: 20, padding: '10px 24px' }}
              onClick={() => handleNavigate('dashboard')}
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      );
    }

    switch (page) {
      case 'dashboard':
        return <Dashboard users={combinedUsers} conversations={conversations} onNavigate={handleNavigate} onMessage={handleMessageUser} onViewProfile={handleViewProfile} />;
      case 'search':
        return <SearchPage users={combinedUsers} onMessage={handleMessageUser} onViewProfile={handleViewProfile} />;

      // Task 2 — MessagesPage receives fetchMessages as onFetchMessages.
      // MessagesPage already calls it inside a useEffect on activeId change,
      // so every time the user opens a conversation — or the page reloads and
      // MessagesPage re-mounts — the latest messages are pulled from the DB.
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

      case 'profile': {
        const profileUser    = selectedUser ?? user;
        const profileId      = String(profileUser?._id ?? profileUser?.id ?? '');
        const profileReviews = reviewsMap[profileId] ?? [];
        return (
          <ProfilePage
            user={profileUser}
            isOwnProfile={!selectedUser}
            reviews={profileReviews}
            currentUserId={String(user?._id ?? user?.id)}
            onToast={showToast}
            onSave={handleSaveSkills}
            onSaveProfile={handleSaveProfile}
            onSubmitReview={handleSubmitReview}
            onBack={selectedUser ? () => { setSelectedUser(null); setPage('search'); } : null}
          />
        );
      }

      case 'admin':
        return <AdminPage users={ADMIN_USERS} allUsers={[...skills, ...USERS]} onToast={showToast} />;

      default:
        return <Dashboard users={combinedUsers} conversations={conversations} onNavigate={handleNavigate} onMessage={handleMessageUser} onViewProfile={handleViewProfile} />;
    }
  };

  // ── JSX ───────────────────────────────────────────────────────────────────
  // Task 1 — NAV items with requiresAdmin:true are only rendered for admins.
  const visibleNav = NAV.filter((item) => !item.requiresAdmin || isAdmin(user));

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
              {/* Main nav items */}
              <div className="nav-label">Main</div>
              {visibleNav.filter(i => !['profile', 'admin'].includes(i.id)).map((item) => (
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

              {/* Account items */}
              <div className="nav-label">Account</div>
              {visibleNav.filter(i => ['profile', 'admin'].includes(i.id)).map((item) => (
                <div
                  key={item.id}
                  className={`nav-item ${page === item.id ? 'active' : ''}`}
                  onClick={() => handleNavigate(item.id)}
                >
                  <span style={{ fontSize: 16 }}>{item.icon}</span>
                  <span>{item.label}</span>
                  {/* Task 1 — visual indicator on the admin link */}
                  {item.id === 'admin' && (
                    <span style={{
                      marginLeft   : 'auto',
                      fontSize     : 10,
                      padding      : '2px 6px',
                      borderRadius : 8,
                      background   : 'var(--coral-bg)',
                      color        : 'var(--coral)',
                      fontWeight   : 600,
                    }}>
                      ADMIN
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div
              className="sidebar-user"
              onClick={() => { setSelectedUser(null); setPage('profile'); fetchReviews(user?._id ?? user?.id); }}
            >
              <Avatar user={{ initials: user.name?.charAt(0) ?? 'K', color: user.avatarColor || 'purple' }} size={36} />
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