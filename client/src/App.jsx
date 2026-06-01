// Root application component — owns all shared state, API calls, socket connection, and page routing.
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { io as socketIO } from 'socket.io-client';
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

const isAdmin = (u) => u?.role === 'admin';

export default function App() {
  const [user,          setUser]          = useState(null);
  const [dbUsers,       setDbUsers]       = useState([]);
  const [page,          setPage]          = useState('dashboard');
  const [toast,         setToast]         = useState(null);
  const [search,        setSearch]        = useState('');
  const [selectedUser,  setSelectedUser]  = useState(null);
  const [conversations, setConversations] = useState([]);
  const [messages,      setMessages]      = useState({});
  const [activeConvId,  setActiveConvId]  = useState(null);
  const [reviewsMap,    setReviewsMap]    = useState({});
  const [matchedUsers,  setMatchedUsers]  = useState([]);
  const socketRef = useRef(null);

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
        if (normalised.status === 'warning') {
          showToast('Warning: Your account has received an administrative warning. Please follow the community guidelines.');
        }
      } catch (err) {
        console.error('Bootstrap user fetch failed, using cached data:', err.message);
        const normalised = normaliseUser(saved);
        setUser(normalised);
        if (normalised.status === 'warning') {
          showToast('Warning: Your account has received an administrative warning. Please follow the community guidelines.');
        }
      }

      fetchUsers();
      fetchMatches();
      fetchConversations(userId);
    };
    bootstrap();
  }, []);

  const myIdForSocket = user ? String(user._id ?? user.id) : null;
  // ref so socket handlers always see the latest id without re-registering
  const myIdRef = useRef(myIdForSocket);
  useEffect(() => { myIdRef.current = myIdForSocket; }, [myIdForSocket]);

  useEffect(() => {
    if (!myIdForSocket) return;
    const s = socketIO('http://localhost:5000', { auth: { userId: myIdForSocket } });
    socketRef.current = s;

    function handleNewMessage(msg) {
      const convId = String(msg.conversationId);
      setMessages((prev) => ({
        ...prev,
        [convId]: [...(prev[convId] ?? []), msg],
      }));
      setConversations((prev) =>
        prev.map((c) =>
          String(c.id) === convId
            ? { ...c, lastMessage: msg.text, time: 'Just now', unread: String(msg.senderId) !== myIdRef.current }
            : c
        )
      );
    }

    function handleConversationDeleted({ conversationId }) {
      const convId = String(conversationId);
      setConversations((prev) => prev.filter((c) => String(c.id) !== convId));
      setMessages((prev) => { const next = { ...prev }; delete next[convId]; return next; });
      setActiveConvId((prev) => (String(prev) === convId ? null : prev));
    }

    function handleMeetingStatusUpdated({ msgId, status, conversationId }) {
      const convId = String(conversationId);
      setMessages((prev) => ({
        ...prev,
        [convId]: (prev[convId] ?? []).map((m) =>
          String(m.id ?? m._id) === String(msgId) ? { ...m, meetingStatus: status } : m
        ),
      }));
    }

    s.on('new-message', handleNewMessage);
    s.on('conversation-deleted', handleConversationDeleted);
    s.on('meeting-status-updated', handleMeetingStatusUpdated);

    return () => {
      s.off('new-message', handleNewMessage);
      s.off('conversation-deleted', handleConversationDeleted);
      s.off('meeting-status-updated', handleMeetingStatusUpdated);
      s.disconnect();
      socketRef.current = null;
    };
  }, [myIdForSocket]);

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

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/api/users');
      setDbUsers(data);
    } catch (err) {
      console.error('fetchUsers:', err.message);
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

  const fetchMessages = useCallback(async (convId) => {
    if (!convId || String(convId).startsWith('temp_')) return;
    try {
      const { data } = await api.get(`/api/messages/${convId}`);
      setMessages((prev) => ({ ...prev, [convId]: data }));
    } catch (err) {
      console.error('fetchMessages:', err.message);
    }
  }, []);

  // Fetches the top 5 skill-matched peers for the logged-in user.
  const fetchMatches = async () => {
    try {
      const { data } = await api.get('/api/users/matches');
      setMatchedUsers(data);
    } catch (err) {
      console.error('fetchMatches:', err.message);
    }
  };

  // Loads reviews for a given user and stores them in reviewsMap keyed by userId.
  const fetchReviews = useCallback(async (userId) => {
    if (!userId) return;
    try {
      const { data } = await api.get(`/api/reviews/${userId}`);
      setReviewsMap((prev) => ({ ...prev, [String(userId)]: data }));
    } catch (err) {
      console.error('fetchReviews:', err.message);
    }
  }, []);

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

  const handleViewProfile = (peerUser) => {
    setSelectedUser(peerUser);
    setPage('profile');
    fetchReviews(peerUser._id ?? peerUser.id);
  };

  const handleNavigate = (pageId) => {
    if (pageId === 'admin' && !isAdmin(user)) {
      showToast('Access denied — Admin only.');
      return;
    }
    if (pageId !== 'profile') setSelectedUser(null);
    if (pageId === 'admin') fetchUsers();
    setPage(pageId);
  };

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
      const body = { bio: updated.bio, dept: updated.dept };
      if (updated.avatarColor) body.avatarColor = updated.avatarColor;
      const { data } = await api.patch(`/api/users/${userId}/profile`, body);
      const updatedUser = normaliseUser(data);
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      showToast('Profile updated!');
    } catch (err) {
      console.error('handleSaveProfile:', err.message);
      showToast('Could not save profile — try again.');
    }
  };

  // Posts a new review and appends it optimistically to reviewsMap without a refetch.
  const handleSubmitReview = async ({ targetUserId, rating, comment }) => {
    const reviewerId = user?._id ?? user?.id;
    try {
      const { data } = await api.post('/api/reviews', { reviewerId, targetUserId, rating, comment });
      const newEntry = {
        _id      : data.review?._id ?? Date.now(),
        from     : user?.name ?? 'A peer',
        rating,
        comment,
        createdAt: new Date().toISOString(),
      };
      setReviewsMap((prev) => ({
        ...prev,
        [String(targetUserId)]: [...(prev[String(targetUserId)] ?? []), newEntry],
      }));
      showToast('Review submitted!');
      return data;
    } catch (err) {
      const msg = err.response?.data?.message ?? 'Could not submit review.';
      showToast(msg);
      throw err;
    }
  };

  // Guards against non-ObjectId mock user IDs before sending the PATCH request to the admin route.
  const handleUpdateUserStatus = async (userId, newStatus) => {
    const isDbUser = /^[a-f\d]{24}$/i.test(String(userId));
    if (!isDbUser) {
      showToast('This user exists only in mock data — re-run /api/users/seed-mocks to manage their status.');
      return;
    }
    try {
      await api.patch(`/api/admin/users/${userId}/status`, { status: newStatus });
      setDbUsers((prev) =>
        prev.map((u) => String(u._id ?? u.id) === String(userId) ? { ...u, status: newStatus } : u)
      );
      showToast(`User status set to "${newStatus}".`);
    } catch (err) {
      const detail = err.response?.data?.message ?? err.message;
      console.error('[handleUpdateUserStatus]', userId, detail);
      showToast(`Status update failed: ${detail}`);
    }
  };

  const handleSendMessage = async (convId, text, opts = {}) => {
    const userId = user?._id ?? user?.id;
    const newMsg = {
      id       : Date.now(),
      from     : 'me',
      senderId : userId,
      text,
      time     : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ...opts,
    };

    const preview = opts.type === 'meeting_proposal' ? '📅 Meeting Proposal' : text;
    setMessages((prev) => ({ ...prev, [convId]: [...(prev[convId] ?? []), newMsg] }));
    setConversations((prev) =>
      prev.map((c) => c.id === convId ? { ...c, lastMessage: preview, time: 'Just now', unread: false } : c)
    );

    try {
      const { data: saved } = await api.post('/api/messages', {
        conversationId : convId,
        senderId       : userId,
        text,
        ...opts,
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

  const handleUpdateMeetingStatus = async (msgId, convId, status) => {
    setMessages((prev) => ({
      ...prev,
      [convId]: (prev[convId] ?? []).map((m) =>
        String(m.id ?? m._id) === String(msgId) ? { ...m, meetingStatus: status } : m
      ),
    }));
    try {
      await api.patch(`/api/messages/${msgId}/status`, { status });
    } catch (err) {
      console.error('handleUpdateMeetingStatus:', err.message);
    }
  };

  const handleMarkRead = (convId) => {
    setConversations((prev) =>
      prev.map((c) => c.id === convId ? { ...c, unread: false } : c)
    );
    if (String(convId).startsWith('temp_')) return;
    api.patch(`/api/conversations/${convId}/read`).catch(() => {});
  };

  const handleDeleteConversation = async (convId) => {
    setConversations((prev) => prev.filter((c) => c.id !== convId));
    setMessages((prev) => { const next = { ...prev }; delete next[convId]; return next; });
    if (activeConvId === convId) setActiveConvId(null);

    if (String(convId).startsWith('temp_')) return;
    try {
      await api.delete(`/api/conversations/${convId}`);
    } catch (err) {
      console.error('handleDeleteConversation:', err.message);
    }
  };

  // Opens an existing conversation or creates a temporary one prefixed with 'temp_' until the first message is sent.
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

  const myId = String(user?._id ?? user?.id ?? '');

  const combinedUsers = [...dbUsers, ...USERS]
    .filter((u) => u.role !== 'admin')
    .filter((u) => String(u._id ?? u.id) !== myId)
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

  const renderPage = () => {
    if (!user) return null;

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
        return <Dashboard users={combinedUsers} conversations={conversations} matchedUsers={matchedUsers} onNavigate={handleNavigate} onMessage={handleMessageUser} onViewProfile={handleViewProfile} />;

      case 'search':
        return <SearchPage users={combinedUsers} onMessage={handleMessageUser} onViewProfile={handleViewProfile} />;

      case 'messages':
        return (
          <MessagesPage
            conversations={conversations}
            messages={messages}
            users={[...dbUsers, ...USERS]}
            currentUser={user}
            initialActiveId={activeConvId}
            onSendMessage={handleSendMessage}
            onMarkRead={handleMarkRead}
            onViewProfile={handleViewProfile}
            onFetchMessages={fetchMessages}
            onDeleteConversation={handleDeleteConversation}
            onUpdateMeetingStatus={handleUpdateMeetingStatus}
          />
        );

      case 'profile': {
        const profileUser    = selectedUser ?? user;
        const profileId      = String(profileUser?._id ?? profileUser?.id ?? '');
        const profileReviews = reviewsMap[profileId] ?? profileUser?.reviews ?? [];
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

      case 'admin': {
        const dbEmails = new Set(dbUsers.map((u) => (u.email ?? '').toLowerCase()));
        const mergedAdminUsers = [
          ...dbUsers,
          ...ADMIN_USERS.filter((u) => !dbEmails.has((u.email ?? '').toLowerCase())),
        ];
        return <AdminPage users={mergedAdminUsers} onUpdateStatus={handleUpdateUserStatus} onToast={showToast} />;
      }

      default:
        return <Dashboard users={combinedUsers} conversations={conversations} matchedUsers={matchedUsers} onNavigate={handleNavigate} onMessage={handleMessageUser} onViewProfile={handleViewProfile} />;
    }
  };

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

              <div className="nav-label">Account</div>
              {visibleNav.filter(i => ['profile', 'admin'].includes(i.id)).map((item) => (
                <div
                  key={item.id}
                  className={`nav-item ${page === item.id ? 'active' : ''}`}
                  onClick={() => handleNavigate(item.id)}
                >
                  <span style={{ fontSize: 16 }}>{item.icon}</span>
                  <span>{item.label}</span>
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
            if (normalised.status === 'warning') {
              showToast('Warning: Your account has received an administrative warning. Please follow the community guidelines.');
            }
            fetchUsers();
            fetchMatches();
            fetchConversations(normalised._id ?? normalised.id);
          }}
        />
      )}
      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
