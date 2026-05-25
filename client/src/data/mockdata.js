export const USERS = [
  {
    id: 1, name: 'Asel Nur', initials: 'AN',
    dept: 'Computer Engineering', color: 'purple',
    bio: 'CS student passionate about algorithms and music. Happy to trade coding skills for language lessons!',
    rating: 4.8, reviewCount: 12, sessions: 23, conversationCount: 11,
    teach: ['Python', 'Algorithms', 'React'],
    learn: ['Spanish', 'Guitar', 'Photography'],
    reviews: [
      { reviewerName: 'Ceren Yıldız',  rating: 5, comment: 'Asel explained React component patterns better than any tutorial I\'ve found. Incredibly patient — our Piano-for-React exchange was the best trade I\'ve made on this platform!', date: '2026-05-02' },
      { reviewerName: 'Emre Kaya',     rating: 5, comment: 'Hands-down the best Algorithms tutor on campus. She walked me through dynamic programming step-by-step and I finally cracked it. Highly recommend.', date: '2026-04-18' },
      { reviewerName: 'Fatma Güneş',   rating: 5, comment: 'Traded French lessons for Python help and honestly it was the best decision. Asel has a genuine talent for making tough concepts feel approachable.', date: '2026-04-05' },
    ],
  },
  {
    id: 2, name: 'Birkan Öztürk', initials: 'BÖ',
    dept: 'Electrical Engineering', color: 'green',
    bio: 'EE junior who loves electronics and photography. Looking for help with statistics in exchange for circuit design tutoring.',
    rating: 4.5, reviewCount: 8, sessions: 14, conversationCount: 6,
    teach: ['Circuit Design', 'MATLAB', 'Arduino'],
    learn: ['Statistics', 'Piano', 'Spanish'],
    reviews: [
      { reviewerName: 'Asel Nur',      rating: 5, comment: 'Birkan is an absolute legend with Arduino. Helped me build a sensor project in one afternoon that I\'d been stuck on for weeks. Genius-level practical skills.', date: '2026-05-10' },
      { reviewerName: 'Emre Kaya',     rating: 4, comment: 'Very thorough MATLAB explanation — covered everything I needed for my signal processing lab. Would definitely swap skills with Birkan again.', date: '2026-04-22' },
      { reviewerName: 'Mert Doğan',    rating: 5, comment: 'Circuit design explained perfectly. Birkan has a rare ability to connect theoretical concepts to real hardware. My prototyping skills went from zero to functional!', date: '2026-03-30' },
    ],
  },
  {
    id: 3, name: 'Ceren Yıldız', initials: 'CY',
    dept: 'Music', color: 'amber',
    bio: 'Classical pianist and music theory nerd. I can teach piano, ear training, and harmony in exchange for tech skills.',
    rating: 5.0, reviewCount: 20, sessions: 38, conversationCount: 14,
    teach: ['Piano', 'Music Theory', 'Guitar'],
    learn: ['Python', 'Web Design', 'Photoshop'],
    reviews: [
      { reviewerName: 'Asel Nur',      rating: 5, comment: 'Ceren is an extraordinary Piano teacher. Within three sessions I was already playing simple pieces. Her patience and structured approach are remarkable.', date: '2026-05-08' },
      { reviewerName: 'Emre Kaya',     rating: 5, comment: 'Traded Node.js lessons for Guitar — absolutely worth it. Ceren breaks down music theory in a way that finally makes sense to a non-musician like me.', date: '2026-04-25' },
      { reviewerName: 'Birkan Öztürk', rating: 5, comment: 'Best skill exchange I\'ve had so far. Ceren taught me the basics of Music Theory and I\'m already writing my own simple melodies.', date: '2026-04-12' },
    ],
  },
  {
    id: 4, name: 'Deniz Arslan', initials: 'DA',
    dept: 'Business Administration', color: 'coral',
    bio: 'Business student with strong Excel and presentation skills. Looking to improve coding abilities.',
    rating: 4.2, reviewCount: 6, sessions: 9, conversationCount: 4,
    teach: ['Excel', 'Presentation', 'Marketing'],
    learn: ['JavaScript', 'Data Analysis', 'Statistics'],
    reviews: [
      { reviewerName: 'Can Baran',     rating: 4, comment: 'Deniz gave me a really solid grounding in marketing fundamentals. The presentation techniques she shared have already helped me in job interviews.', date: '2026-05-05' },
      { reviewerName: 'Burak Çelik',   rating: 5, comment: 'Amazing Excel skills! Deniz showed me pivot table tricks that save me hours every week. Super clear explanations and very generous with her time.', date: '2026-04-20' },
      { reviewerName: 'İrem Şahin',    rating: 4, comment: 'Learned a lot about business presentations from Deniz. Very organised, practical approach to teaching and always happy to answer follow-up questions.', date: '2026-03-25' },
    ],
  },
  {
    id: 5, name: 'Emre Kaya', initials: 'EK',
    dept: 'Computer Engineering', color: 'purple',
    bio: 'Full-stack dev and language enthusiast. Fluent in Turkish, English, German — looking to learn music.',
    rating: 4.7, reviewCount: 15, sessions: 29, conversationCount: 13,
    teach: ['JavaScript', 'Node.js', 'MongoDB'],
    learn: ['German Lit.', 'Guitar', 'Piano'],
    reviews: [
      { reviewerName: 'Asel Nur',      rating: 5, comment: 'Emre is an exceptional Node.js mentor. He guided me through building my first REST API from scratch — clear, methodical, and genuinely enthusiastic about teaching.', date: '2026-05-12' },
      { reviewerName: 'Ceren Yıldız',  rating: 5, comment: 'Trading Piano lessons for JavaScript was my best idea this semester. Emre is incredibly knowledgeable and always patient with my follow-up questions.', date: '2026-04-28' },
      { reviewerName: 'Fatma Güneş',   rating: 4, comment: 'Emre helped me understand MongoDB for a university project. Explained the concepts well and shared loads of useful resources. Highly recommend!', date: '2026-04-10' },
    ],
  },
  {
    id: 6, name: 'Fatma Güneş', initials: 'FG',
    dept: 'Languages', color: 'green',
    bio: 'Linguistics student and polyglot. I speak 4 languages and love helping others learn new ones.',
    rating: 4.9, reviewCount: 18, sessions: 31, conversationCount: 15,
    teach: ['French', 'German', 'Turkish Grammar'],
    learn: ['Python', 'Web Design', 'Excel'],
    reviews: [
      { reviewerName: 'Ceren Yıldız',  rating: 5, comment: 'Fatma is an incredible language teacher. My French pronunciation improved dramatically after just four sessions. She is endlessly patient and encouraging.', date: '2026-05-15' },
      { reviewerName: 'Asel Nur',      rating: 5, comment: 'I traded Python lessons for German and it was one of the best experiences on this platform. Fatma tailors every lesson to your level and learning style.', date: '2026-04-30' },
      { reviewerName: 'Emre Kaya',     rating: 5, comment: 'Fatma helped me understand Turkish grammar nuances that had confused me for years. Her structured approach and passion for languages is truly inspiring.', date: '2026-04-16' },
    ],
  },

  {
    id: 7, name: 'Selin Yılmaz', initials: 'SY',
    dept: 'Industrial Design', color: 'amber',
    bio: 'Industrial design student with a passion for product aesthetics. I can teach Photoshop, Illustrator, and sketching — eager to learn coding for interactive prototypes.',
    rating: 4.6, reviewCount: 9, sessions: 17, conversationCount: 8,
    teach: ['Photoshop', 'Illustrator', 'Product Sketching'],
    learn: ['JavaScript', 'Figma Prototyping', 'React'],
    reviews: [
      { reviewerName: 'İrem Şahin',    rating: 5, comment: 'Selin is a Photoshop wizard. In two sessions she completely transformed how I approach digital composition. Incredibly clear and inspiring to work with.', date: '2026-05-07' },
      { reviewerName: 'Zeynep Kara',   rating: 5, comment: 'Traded survey design for Illustrator lessons and it was a fantastic exchange. Selin has a brilliant eye for design and explains her creative thinking beautifully.', date: '2026-04-23' },
      { reviewerName: 'Asel Nur',      rating: 5, comment: 'Selin taught me product sketching as part of our exchange. Her visual explanations are extraordinary — better than any tutorial I\'ve found online.', date: '2026-04-08' },
    ],
  },
  {
    id: 8, name: 'Can Baran', initials: 'CB',
    dept: 'Business Administration', color: 'coral',
    bio: 'Finance-focused business student who lives in spreadsheets. Will trade Excel wizardry and financial modelling for anything that helps me automate my reports.',
    rating: 4.3, reviewCount: 7, sessions: 11, conversationCount: 5,
    teach: ['Excel', 'Financial Modelling', 'PowerPoint'],
    learn: ['Python', 'SQL', 'Tableau'],
    reviews: [
      { reviewerName: 'Burak Çelik',   rating: 4, comment: 'Can is a financial modelling pro. He walked me through DCF analysis in a way that finally clicked for me. Great for anyone wanting real-world finance skills.', date: '2026-05-03' },
      { reviewerName: 'Deniz Arslan',  rating: 5, comment: 'Learned advanced Excel from Can as part of our exchange. His structured approach to spreadsheets is genuinely impressive — highly recommend!', date: '2026-04-19' },
      { reviewerName: 'Mert Doğan',    rating: 4, comment: 'Can helped me build a proper budget tracker for my side project. Clear instructions and very generous with his time.', date: '2026-03-28' },
    ],
  },
  {
    id: 9, name: 'Zeynep Kara', initials: 'ZK',
    dept: 'Psychology', color: 'purple',
    bio: 'Psychology student interested in UX research and human behaviour. Happy to share research methods and Turkish in exchange for design or stats skills.',
    rating: 4.4, reviewCount: 5, sessions: 8, conversationCount: 3,
    teach: ['Turkish', 'Research Methods', 'Survey Design'],
    learn: ['Figma', 'SPSS', 'Data Visualisation'],
    reviews: [
      { reviewerName: 'Selin Yılmaz',  rating: 5, comment: 'Zeynep\'s research methodology session was eye-opening. She completely reframed how I think about user testing for my design projects.', date: '2026-05-09' },
      { reviewerName: 'İrem Şahin',    rating: 4, comment: 'Traded drawing lessons for Turkish grammar help — loved it. Zeynep is a thoughtful, structured teacher who genuinely cares that you understand the material.', date: '2026-04-24' },
      { reviewerName: 'Fatma Güneş',   rating: 5, comment: 'Outstanding survey design workshop. Zeynep explained sampling and bias in a way that was both rigorous and easy to follow. Fantastic exchange!', date: '2026-04-11' },
    ],
  },
  {
    id: 10, name: 'Mert Doğan', initials: 'MD',
    dept: 'Mechanical Engineering', color: 'green',
    bio: 'Mech-E student with hands-on 3D modelling experience. Can trade CAD skills for anything in the programming world.',
    rating: 4.1, reviewCount: 4, sessions: 6, conversationCount: 2,
    teach: ['SolidWorks', 'AutoCAD', '3D Printing'],
    learn: ['Python', 'Arduino', 'Machine Learning'],
    reviews: [
      { reviewerName: 'Birkan Öztürk', rating: 5, comment: 'Mert walked me through SolidWorks from the very basics. His methodical approach to 3D modelling is excellent — my CAD skills improved massively in just a few sessions.', date: '2026-05-06' },
      { reviewerName: 'Can Baran',     rating: 4, comment: 'Great AutoCAD session. Mert is patient and thorough, and the workflow tips he shared have already saved me a significant amount of time on my projects.', date: '2026-04-21' },
      { reviewerName: 'Emre Kaya',     rating: 4, comment: 'Traded MongoDB lessons for 3D Printing guidance and it was a great deal. Mert clearly knows his hardware inside out and explains it brilliantly.', date: '2026-03-29' },
    ],
  },
  {
    id: 11, name: 'İrem Şahin', initials: 'İŞ',
    dept: 'Fine Arts', color: 'amber',
    bio: 'Fine arts student who paints and illustrates digitally. Looking to trade drawing and creativity workshops for web or video editing skills.',
    rating: 4.8, reviewCount: 11, sessions: 19, conversationCount: 9,
    teach: ['Drawing', 'Watercolour', 'Digital Illustration'],
    learn: ['Premiere Pro', 'Web Design', 'Photography'],
    reviews: [
      { reviewerName: 'Selin Yılmaz',  rating: 5, comment: 'İrem\'s watercolour technique sessions are simply magical. She has a wonderful way of breaking down intimidating artistic concepts into achievable, joyful steps.', date: '2026-05-11' },
      { reviewerName: 'Zeynep Kara',   rating: 5, comment: 'Traded research methods for digital illustration lessons and loved every session. İrem is endlessly creative and incredibly generous as a teacher.', date: '2026-04-27' },
      { reviewerName: 'Ceren Yıldız',  rating: 5, comment: 'İrem helped me create promotional artwork for my music recital. Her eye for composition is extraordinary and she made the whole process genuinely enjoyable.', date: '2026-04-13' },
    ],
  },
  {
    id: 12, name: 'Burak Çelik', initials: 'BÇ',
    dept: 'Management Information Systems', color: 'purple',
    bio: 'MIS student bridging business and tech. Fluent in SQL and database design — want to improve my front-end and data science skills.',
    rating: 4.5, reviewCount: 10, sessions: 15, conversationCount: 7,
    teach: ['SQL', 'Database Design', 'Excel Macros'],
    learn: ['React', 'Pandas', 'Tableau'],
    reviews: [
      { reviewerName: 'Can Baran',     rating: 4, comment: 'Burak is a SQL master. He optimised my database queries for a class project and explained every step clearly. Exactly the kind of focused, practical teaching I needed.', date: '2026-05-04' },
      { reviewerName: 'Asel Nur',      rating: 5, comment: 'Traded React knowledge for database design guidance and it was a fantastic exchange. Burak\'s understanding of schema normalisation is seriously impressive.', date: '2026-04-26' },
      { reviewerName: 'Deniz Arslan',  rating: 5, comment: 'Burak taught me Excel Macros that have completely automated my weekly reports. Incredibly knowledgeable and patient throughout our sessions.', date: '2026-04-09' },
    ],
  },

  {
    id: 0, name: 'System Admin', initials: 'SA',
    dept: 'Administration', color: 'coral',
    bio: 'Platform administrator for SkillX. Not a student — this account is for system management only.',
    rating: 0, reviewCount: 0, sessions: 0, conversationCount: 0,
    role: 'admin',
    email: 'admin@okan.edu.tr',
    teach: [], learn: [], reviews: [],
  },
];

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
  { id: 1,  name: 'Asel Nur',          email: 'asel.n@okan.edu.tr',    dept: 'Computer Engineering',        sessions: 23, conversationCount: 11, status: 'active'  },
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

export const NAV = [
  { id: 'dashboard', label: 'Dashboard',      icon: '◈' },
  { id: 'search',    label: 'Discover Skills', icon: '◎' },
  { id: 'messages',  label: 'Messages',        icon: '◷' },
  { id: 'profile',   label: 'My Profile',      icon: '◉' },
  { id: 'admin',     label: 'Admin Panel',     icon: '⬡', requiresAdmin: true },
];
