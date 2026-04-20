import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

// Sayfa Bileşenleri
import Dashboard    from './pages/Dashboard';
import SearchPage   from './pages/SearchPage';
import MessagesPage from './pages/MessagesPage';
import ProfilePage  from './pages/ProfilePage';
import AdminPage    from './pages/AdminPage';

// Genel Bileşenler
import Login  from './pages/Login';
import Avatar from './components/Avatar';
import Toast  from './components/Toast';

// Veri ve İkonlar
import { CONVERSATIONS, MESSAGES, NAV, USERS } from './data/mockData';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  search:    'Discover Skills',
  messages:  'Messages',
  profile:   'My Profile',
  admin:     'Admin Panel',
};

function App() {
  const [user,         setUser]         = useState(null);
  const [skills,       setSkills]       = useState([]);
  const [page,         setPage]         = useState('dashboard');
  const [toast,        setToast]        = useState(null);
  const [search,       setSearch]       = useState('');
  // Feature 2: track which peer's profile to show (null = show logged-in user's own profile)
  const [selectedUser, setSelectedUser] = useState(null);

  // 1. Kullanıcı oturumunu ve verileri kontrol et
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      fetchSkills();
    }
  }, []);

  // 2. Veritabanından gerçek yetenekleri çek
  const fetchSkills = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/skills');
      setSkills(response.data);
    } catch (err) {
      console.error('Error fetching skills:', err);
    }
  };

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

  // Feature 2: navigate to a peer's profile instead of the logged-in user's own page
  const handleViewProfile = (peerUser) => {
    setSelectedUser(peerUser);
    setPage('profile');
  };

  // When navigating to any page other than 'profile', clear the selected peer
  // so that going back to profile via the nav shows the logged-in user's own page.
  const handleNavigate = (pageId) => {
    if (pageId !== 'profile') setSelectedUser(null);
    setPage(pageId);
  };

  // Veritabanından gelenleri ve mockData'daki kullanıcıları birleştir
  const combinedUsers = [...skills, ...USERS];

  // Determine the page title — peer profiles show the peer's name
  const pageTitle =
    page === 'profile' && selectedUser
      ? `${selectedUser.name}'s Profile`
      : PAGE_TITLES[page];

  const renderPage = () => {
    if (!user) return null;

    switch (page) {
      case 'dashboard':
        return (
          <Dashboard
            users={combinedUsers}
            onNavigate={handleNavigate}
            onMessage={() => handleNavigate('messages')}
            onViewProfile={handleViewProfile}
          />
        );
      case 'search':
        return (
          <SearchPage
            users={combinedUsers}
            onMessage={() => handleNavigate('messages')}
            onViewProfile={handleViewProfile}
          />
        );
      case 'messages':
        return (
          <MessagesPage
            conversations={CONVERSATIONS}
            messages={MESSAGES}
            users={combinedUsers}
            currentUser={user}
          />
        );
      case 'profile':
        return (
          <ProfilePage
            // If a peer was selected show their profile (read-only),
            // otherwise show the logged-in user's editable profile.
            user={selectedUser ?? user}
            isOwnProfile={!selectedUser}
            onToast={showToast}
            onSave={(updated) => console.log('Save:', updated)}
            onBack={selectedUser ? () => setPage('search') : null}
          />
        );
      case 'admin':
        return (
          <AdminPage
            users={[]}
            allUsers={combinedUsers}
            onToast={showToast}
          />
        );
      default:
        return <Dashboard users={combinedUsers} onNavigate={handleNavigate} onViewProfile={handleViewProfile} />;
    }
  };

  return (
    <div className="app">
      {user ? (
        <>
          {/* SIDEBAR */}
          <div className="sidebar">
            <div className="logo-area">
              {/* Feature 1: logo click navigates to dashboard */}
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
                  {item.badge && <span className="nav-badge">{item.badge}</span>}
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

            <div className="sidebar-user" onClick={() => { setSelectedUser(null); setPage('profile'); }}>
              <Avatar
                user={{ initials: user.name?.charAt(0) || 'K', color: 'purple' }}
                size={36}
              />
              <div className="user-info">
                <div className="name">{user.name}</div>
                <div className="dept">Software Student</div>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); handleLogout(); }}
                style={{
                  marginLeft: 'auto',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text3)',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                Logout
              </button>
            </div>
          </div>

          {/* MAIN CONTENT */}
          <div className="main">
            <div className="topbar">
              <div className="page-title">{pageTitle}</div>
              {page !== 'messages' && (
                <div className="search-bar">
                  <span className="search-icon">🔍</span>
                  <input
                    placeholder="Search skills..."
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
        <Login onLoginSuccess={(u) => { setUser(u); fetchSkills(); }} />
      )}

      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
    </div>
  );
}

export default App;
