// src/data/mockData.js

export const USERS = [
  {
    id: 1,
    name: 'Asel Nurlanovna',
    initials: 'AN',
    dept: 'Computer Engineering',
    color: 'purple',
    bio: 'CS student passionate about algorithms and music. Happy to trade coding skills for language lessons!',
    rating: 4.8,
    reviews: 12,
    sessions: 23,
    teach: ['Python', 'Algorithms', 'React'],
    learn: ['Spanish', 'Guitar', 'Photography'],
  },
  {
    id: 2,
    name: 'Birkan Öztürk',
    initials: 'BÖ',
    dept: 'Electrical Engineering',
    color: 'green',
    bio: 'EE junior who loves electronics and photography.',
    rating: 4.5,
    reviews: 8,
    sessions: 14,
    teach: ['Circuit Design', 'MATLAB', 'Arduino'],
    learn: ['Statistics', 'Piano', 'Spanish'],
  },
  {
    id: 3,
    name: 'Ceren Yıldız',
    initials: 'CY',
    dept: 'Music',
    color: 'amber',
    bio: 'Classical pianist and music theory nerd.',
    rating: 5.0,
    reviews: 20,
    sessions: 38,
    teach: ['Piano', 'Music Theory', 'Guitar'],
    learn: ['Python', 'Web Design', 'Photoshop'],
  }
];

// Mevcut giriş yapmış kullanıcı (Geçici olarak Asel seçili)
export const ME = USERS[0]; 

export const CONVERSATIONS = [
  { id: 1, userId: 3, lastMessage: 'Sure! How about Tuesday at 3pm?', time: '2m ago', unread: true },
  { id: 2, userId: 2, lastMessage: 'I can help with MATLAB next week', time: '3h ago', unread: false },
];

export const MESSAGES = {
  1: [
    { id: 1, from: 3, text: "Hi! I saw you want to learn Piano. I teach it!", time: '10:21 AM' },
    { id: 2, from: 'me', text: "That's great! When can we meet?", time: '10:23 AM' },
    { id: 3, from: 3, text: 'Sure! How about Tuesday at 3pm?', time: '10:28 AM' },
  ],
  2: [
    { id: 1, from: 2, text: 'I can help with MATLAB next week', time: '3h ago' },
  ],
};

export const REVIEWS_DATA = {
  1: [
    { from: 'Emre K.', rating: 5, text: 'Asel is an incredible Python tutor.' },
  ],
};

export const ADMIN_USERS = [
  { id: 1, name: 'Asel Nurlanovna', email: 'asel.n@okan.edu.tr', dept: 'Computer Engineering', sessions: 23, status: 'active' },
  { id: 3, name: 'Ceren Yıldız', email: 'ceren.y@okan.edu.tr', dept: 'Music', sessions: 38, status: 'active' },
];

export const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: '◈' },
  { id: 'search', label: 'Discover Skills', icon: '◎' },
  { id: 'messages', label: 'Messages', icon: '◷', badge: 1 },
  { id: 'profile', label: 'My Profile', icon: '◉' },
  { id: 'admin', label: 'Admin Panel', icon: '⬡' },
];