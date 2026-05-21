// src/data/mockData.js
// Replace API-facing data with real calls in production.
// Mock users are used for the Discover page when no DB users are available.

// ── Task 3 & 4: USERS array — 6 original + 6 new diverse peers + 1 admin ────
export const USERS = [
  // ── Original 6 ──────────────────────────────────────────────────────────
  {
    id: 1, name: 'Asel Nurlanovna', initials: 'AN',
    dept: 'Computer Engineering', color: 'purple',
    bio: 'CS student passionate about algorithms and music. Happy to trade coding skills for language lessons!',
    rating: 4.8, reviews: 12, sessions: 23, conversationCount: 11,
    teach: ['Python', 'Algorithms', 'React'],
    learn: ['Spanish', 'Guitar', 'Photography'],
  },
  {
    id: 2, name: 'Birkan Öztürk', initials: 'BÖ',
    dept: 'Electrical Engineering', color: 'green',
    bio: 'EE junior who loves electronics and photography. Looking for help with statistics in exchange for circuit design tutoring.',
    rating: 4.5, reviews: 8, sessions: 14, conversationCount: 6,
    teach: ['Circuit Design', 'MATLAB', 'Arduino'],
    learn: ['Statistics', 'Piano', 'Spanish'],
  },
  {
    id: 3, name: 'Ceren Yıldız', initials: 'CY',
    dept: 'Music', color: 'amber',
    bio: 'Classical pianist and music theory nerd. I can teach piano, ear training, and harmony in exchange for tech skills.',
    rating: 5.0, reviews: 20, sessions: 38, conversationCount: 14,
    teach: ['Piano', 'Music Theory', 'Guitar'],
    learn: ['Python', 'Web Design', 'Photoshop'],
  },
  {
    id: 4, name: 'Deniz Arslan', initials: 'DA',
    dept: 'Business Administration', color: 'coral',
    bio: 'Business student with strong Excel and presentation skills. Looking to improve coding abilities.',
    rating: 4.2, reviews: 6, sessions: 9, conversationCount: 4,
    teach: ['Excel', 'Presentation', 'Marketing'],
    learn: ['JavaScript', 'Data Analysis', 'Statistics'],
  },
  {
    id: 5, name: 'Emre Kaya', initials: 'EK',
    dept: 'Computer Engineering', color: 'purple',
    bio: 'Full-stack dev and language enthusiast. Fluent in Turkish, English, German — looking to learn music.',
    rating: 4.7, reviews: 15, sessions: 29, conversationCount: 13,
    teach: ['JavaScript', 'Node.js', 'MongoDB'],
    learn: ['German Lit.', 'Guitar', 'Piano'],
  },
  {
    id: 6, name: 'Fatma Güneş', initials: 'FG',
    dept: 'Languages', color: 'green',
    bio: 'Linguistics student and polyglot. I speak 4 languages and love helping others learn new ones.',
    rating: 4.9, reviews: 18, sessions: 31, conversationCount: 15,
    teach: ['French', 'German', 'Turkish Grammar'],
    learn: ['Python', 'Web Design', 'Excel'],
  },

  // ── Task 3: 6 new realistic peers ───────────────────────────────────────
  {
    id: 7, name: 'Selin Yılmaz', initials: 'SY',
    dept: 'Industrial Design', color: 'amber',
    bio: 'Industrial design student with a passion for product aesthetics. I can teach Photoshop, Illustrator, and sketching — eager to learn coding for interactive prototypes.',
    rating: 4.6, reviews: 9, sessions: 17, conversationCount: 8,
    teach: ['Photoshop', 'Illustrator', 'Product Sketching'],
    learn: ['JavaScript', 'Figma Prototyping', 'React'],
  },
  {
    id: 8, name: 'Can Baran', initials: 'CB',
    dept: 'Business Administration', color: 'coral',
    bio: 'Finance-focused business student who lives in spreadsheets. Will trade Excel wizardry and financial modelling for anything that helps me automate my reports.',
    rating: 4.3, reviews: 7, sessions: 11, conversationCount: 5,
    teach: ['Excel', 'Financial Modelling', 'PowerPoint'],
    learn: ['Python', 'SQL', 'Tableau'],
  },
  {
    id: 9, name: 'Zeynep Kara', initials: 'ZK',
    dept: 'Psychology', color: 'purple',
    bio: 'Psychology student interested in UX research and human behaviour. Happy to share research methods and Turkish in exchange for design or stats skills.',
    rating: 4.4, reviews: 5, sessions: 8, conversationCount: 3,
    teach: ['Turkish', 'Research Methods', 'Survey Design'],
    learn: ['Figma', 'SPSS', 'Data Visualisation'],
  },
  {
    id: 10, name: 'Mert Doğan', initials: 'MD',
    dept: 'Mechanical Engineering', color: 'green',
    bio: 'Mech-E student with hands-on 3D modelling experience. Can trade CAD skills for anything in the programming world.',
    rating: 4.1, reviews: 4, sessions: 6, conversationCount: 2,
    teach: ['SolidWorks', 'AutoCAD', '3D Printing'],
    learn: ['Python', 'Arduino', 'Machine Learning'],
  },
  {
    id: 11, name: 'İrem Şahin', initials: 'İŞ',
    dept: 'Fine Arts', color: 'amber',
    bio: 'Fine arts student who paints and illustrates digitally. Looking to trade drawing and creativity workshops for web or video editing skills.',
    rating: 4.8, reviews: 11, sessions: 19, conversationCount: 9,
    teach: ['Drawing', 'Watercolour', 'Digital Illustration'],
    learn: ['Premiere Pro', 'Web Design', 'Photography'],
  },
  {
    id: 12, name: 'Burak Çelik', initials: 'BÇ',
    dept: 'Management Information Systems', color: 'purple',
    bio: 'MIS student bridging business and tech. Fluent in SQL and database design — want to improve my front-end and data science skills.',
    rating: 4.5, reviews: 10, sessions: 15, conversationCount: 7,
    teach: ['SQL', 'Database Design', 'Excel Macros'],
    learn: ['React', 'Pandas', 'Tableau'],
  },

  // ── Task 4: Admin account ────────────────────────────────────────────────
  // NOTE: This entry is used only for sidebar display in the Discover page
  // when the DB is unavailable.  Real admin authentication is handled by the
  // backend (role: 'admin' field on the User document in MongoDB).
  // The admin is excluded from the peer grid by the combinedUsers filter in App.jsx.
  {
    id: 0, name: 'System Admin', initials: 'SA',
    dept: 'Administration', color: 'coral',
    bio: 'Platform administrator for SkillX. Not a student — this account is for system management only.',
    rating: 0, reviews: 0, sessions: 0, conversationCount: 0,
    role: 'admin',
    email: 'admin@okan.edu.tr',
    teach: [], learn: [],
  },
];

// ── Conversations & Messages (mock — replaced by DB data once logged in) ─────
export const CONVERSATIONS = [
  { id: 1, userId: 3, lastMessage: 'Sure! How about Tuesday at 3pm?', time: '2m ago', unread: true },
  { id: 2, userId: 5, lastMessage: 'Thanks for the React session yesterday!', time: '1h ago', unread: false },
  { id: 3, userId: 2, lastMessage: 'I can help with MATLAB next week', time: '3h ago', unread: false },
];

export const MESSAGES = {
  1: [
    { id: 1, from: 3,    text: "Hi! I saw you want to learn Piano. I teach it!", time: '10:21 AM' },
    { id: 2, from: 'me', text: "That's great! I've been wanting to learn for so long. What skill can you use help with?", time: '10:23 AM' },
    { id: 3, from: 3,    text: "I'm actually trying to learn Python for a data science project. Are you good at that?", time: '10:25 AM' },
    { id: 4, from: 'me', text: "Python is one of my strongest skills! I'd love to trade. How often can we meet?", time: '10:26 AM' },
    { id: 5, from: 3,    text: 'Sure! How about Tuesday at 3pm?', time: '10:28 AM' },
  ],
  2: [
    { id: 1, from: 5,    text: 'Thanks for the React session yesterday!', time: 'Yesterday' },
    { id: 2, from: 'me', text: 'My pleasure! You picked it up really quickly.', time: 'Yesterday' },
  ],
  3: [
    { id: 1, from: 2, text: 'I can help with MATLAB next week', time: '3h ago' },
  ],
};

export const REVIEWS_DATA = {
  1: [
    { from: 'Emre K.',    rating: 5, text: 'Asel is an incredible Python tutor. Explained everything clearly and patiently.' },
    { from: 'Ceren Y.',   rating: 5, text: 'Very knowledgeable about React. Helped me fix a bug I was stuck on for days!' },
    { from: 'Birkan Ö.',  rating: 4, text: 'Great session, would definitely recommend to anyone wanting to learn algorithms.' },
  ],
};

export const ADMIN_USERS = [
  { id: 1,  name: 'Asel Nurlanovna',  email: 'asel.n@okan.edu.tr',    dept: 'Computer Engineering',        sessions: 23, conversationCount: 11, status: 'active'  },
  { id: 2,  name: 'Birkan Öztürk',    email: 'birkan.o@okan.edu.tr',   dept: 'Electrical Engineering',      sessions: 14, conversationCount:  6, status: 'active'  },
  { id: 3,  name: 'Ceren Yıldız',     email: 'ceren.y@okan.edu.tr',    dept: 'Music',                       sessions: 38, conversationCount: 14, status: 'active'  },
  { id: 4,  name: 'Deniz Arslan',     email: 'deniz.a@okan.edu.tr',    dept: 'Business',                    sessions:  9, conversationCount:  4, status: 'flagged' },
  { id: 5,  name: 'Emre Kaya',        email: 'emre.k@okan.edu.tr',     dept: 'Computer Engineering',        sessions: 29, conversationCount: 13, status: 'active'  },
  { id: 6,  name: 'Fatma Güneş',      email: 'fatma.g@okan.edu.tr',    dept: 'Languages',                   sessions: 31, conversationCount: 15, status: 'warning' },
  { id: 7,  name: 'Selin Yılmaz',     email: 'selin.y@okan.edu.tr',    dept: 'Industrial Design',           sessions: 17, conversationCount:  8, status: 'active'  },
  { id: 8,  name: 'Can Baran',        email: 'can.b@okan.edu.tr',      dept: 'Business Administration',     sessions: 11, conversationCount:  5, status: 'active'  },
  { id: 9,  name: 'Zeynep Kara',      email: 'zeynep.k@okan.edu.tr',   dept: 'Psychology',                  sessions:  8, conversationCount:  3, status: 'active'  },
  { id: 10, name: 'Mert Doğan',       email: 'mert.d@okan.edu.tr',     dept: 'Mechanical Engineering',      sessions:  6, conversationCount:  2, status: 'active'  },
  { id: 11, name: 'İrem Şahin',       email: 'irem.s@okan.edu.tr',     dept: 'Fine Arts',                   sessions: 19, conversationCount:  9, status: 'active'  },
  { id: 12, name: 'Burak Çelik',      email: 'burak.c@okan.edu.tr',    dept: 'Management Info. Systems',    sessions: 15, conversationCount:  7, status: 'active'  },
];

// NAV — admin item has requiresAdmin: true so App.jsx can filter it
export const NAV = [
  { id: 'dashboard', label: 'Dashboard',      icon: '◈' },
  { id: 'search',    label: 'Discover Skills', icon: '◎' },
  { id: 'messages',  label: 'Messages',        icon: '◷' },
  { id: 'profile',   label: 'My Profile',      icon: '◉' },
  { id: 'admin',     label: 'Admin Panel',     icon: '⬡', requiresAdmin: true },
];
