const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const env = require('../config/env');
const { getDb, closeDb } = require('./index');
const { runMigrations } = require('./migrate');
const { storageService } = require('../services/storageService');

const FRONTEND_ASSETS_DIR = path.resolve(env.backendRoot, '../Frontend/src/assets');

const MIME_MAP = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.pdf': 'application/pdf',
};

async function ensureSeedAsset(sourceFilename, targetPrefix) {
  const src = path.join(FRONTEND_ASSETS_DIR, sourceFilename);
  if (!fs.existsSync(src)) {
    return null;
  }

  const ext = path.extname(sourceFilename).toLowerCase();
  const safeBase = sourceFilename
    .replace(ext, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const destName = `seed-${targetPrefix}-${safeBase}${ext}`;
  const mimeType = MIME_MAP[ext] || 'application/octet-stream';
  const buffer = fs.readFileSync(src);

  if (env.storageDriver === 'supabase') {
    const url = await storageService.uploadBuffer({
      filename: destName,
      buffer,
      mimeType,
      upsert: true,
    });
    return { url, filename: destName, sizeBytes: buffer.length, mimeType, originalName: sourceFilename };
  }

  if (!fs.existsSync(env.uploadDir)) {
    fs.mkdirSync(env.uploadDir, { recursive: true });
  }
  const dest = path.join(env.uploadDir, destName);
  if (!fs.existsSync(dest)) {
    fs.copyFileSync(src, dest);
  }
  const stat = fs.statSync(dest);
  return { url: `/uploads/${destName}`, filename: destName, sizeBytes: stat.size, mimeType, originalName: sourceFilename };
}

async function registerSeedMedia(db, asset, category = 'image') {
  if (!asset || !asset.url) return;
  const existing = await db.get('SELECT id FROM media_files WHERE filename = ?', [asset.filename]);
  if (existing) return;

  await db.run(
    `INSERT INTO media_files (id, filename, original_name, mime_type, size_bytes, category, url, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      crypto.randomUUID(),
      asset.filename,
      asset.originalName,
      asset.mimeType,
      asset.sizeBytes,
      category,
      asset.url,
      new Date().toISOString(),
    ]
  );
}

async function seedPortfolio() {
  await runMigrations();
  const db = getDb();
  const now = new Date().toISOString();

  const existingProfile = await db.get('SELECT id FROM profile WHERE id = 1');
  if (existingProfile) {
    console.log('[db:seed] Portfolio content already exists. Skipping seed to preserve your edits.');
    return;
  }

  const heroAsset = await ensureSeedAsset('papun-selfie.jpeg', 'profile');
  const aboutAsset = await ensureSeedAsset('papunphoto.jpg', 'profile');

  const projects = [
    {
      title: 'Color Picker Chrome Extension',
      short_description: 'A lightweight Chrome extension published on the Chrome Web Store for sampling and copying colors from any webpage.',
      description: 'Built and published a browser utility that lets designers and developers inspect pixels, copy hex/RGB codes instantly, and streamline frontend styling workflows directly inside Chrome.',
      role: 'Creator & Developer',
      category: 'Browser Extension',
      start_date: '2024',
      end_date: '2024',
      technologies: ['HTML5', 'CSS', 'JavaScript', 'Chrome Extensions API'],
      asset: 'color-picker.png',
      github_url: 'https://chromewebstore.google.com/detail/color-picker-tool/dgcogajmelmpejllojibmkfgiimadekg?hl=en',
      live_url: 'https://chromewebstore.google.com/detail/color-picker-tool/dgcogajmelmpejllojibmkfgiimadekg?hl=en',
      is_featured: 1,
    },
    {
      title: 'Aadhaar Card Detection System',
      short_description: 'Full-stack document scanning and detection web application built with Node.js, Express, and EJS.',
      description: 'Server-rendered Node.js & Express application enabling users to upload and verify Aadhaar card documents through a streamlined web interface.',
      role: 'Full-Stack Developer',
      category: 'Full-Stack',
      start_date: '2024',
      end_date: '2024',
      technologies: ['EJS', 'Node.js', 'Express.js', 'JavaScript'],
      asset: 'aadhar.webp',
      github_url: 'https://github.com/Papun-pal/Adhar_scan',
      live_url: '',
      is_featured: 1,
    },
    {
      title: 'Health News Website',
      short_description: 'Modern React web application for browsing curated health headlines and wellness articles.',
      description: 'Responsive single-page application created with React.js to deliver timely health news in a clean, readable layout across mobile and desktop screens.',
      role: 'Frontend Developer',
      category: 'React App',
      start_date: '2024',
      end_date: '2024',
      technologies: ['React.js', 'JavaScript', 'CSS'],
      asset: 'health.avif',
      github_url: 'https://github.com/Papun-pal/health-news-app',
      live_url: '',
      is_featured: 1,
    },
    {
      title: 'Food Delivery Website',
      short_description: 'Responsive food ordering storefront showcasing menus, visual cards, and smooth navigation.',
      description: 'Interactive web frontend crafted for discovering restaurants, browsing meal categories, and exploring a clean ordering flow.',
      role: 'Frontend Developer',
      category: 'Web App',
      start_date: '2024',
      end_date: '2024',
      technologies: ['HTML', 'CSS', 'JavaScript'],
      asset: 'food.png',
      github_url: 'https://github.com/Papun-pal/Food_Delivery_Website',
      live_url: 'https://papun-pal.github.io/food-delivery-app/',
      is_featured: 0,
    },
    {
      title: 'Currency Converter',
      short_description: 'Fast real-time currency conversion tool with clean swap controls and instant feedback.',
      description: 'Web-based currency converter built with vanilla HTML, CSS, and JavaScript for quick multi-currency calculations.',
      role: 'Developer',
      category: 'Utility',
      start_date: '2024',
      end_date: '2024',
      technologies: ['HTML', 'CSS', 'JavaScript'],
      asset: 'currency-converter.webp',
      github_url: 'https://github.com/Papun-pal/CURRENCY-CONVATER',
      live_url: 'https://papun-pal.github.io/CURRENCY-CONVATER/',
      is_featured: 0,
    },
    {
      title: 'Calculator',
      short_description: 'Sleek web calculator supporting everyday arithmetic with responsive button layout.',
      description: 'Minimal calculator interface deployed on Netlify with crisp typography and tactile interactions.',
      role: 'Developer',
      category: 'Utility',
      start_date: '2023',
      end_date: '2023',
      technologies: ['HTML', 'CSS', 'JavaScript'],
      asset: 'calculator.png',
      github_url: 'https://github.com/Papun-pal/Calculator',
      live_url: 'https://calculatorpapun.netlify.app/',
      is_featured: 0,
    },
    {
      title: 'Rock Paper Scissors Game',
      short_description: 'Interactive browser game with instant score tracking and snappy round feedback.',
      description: 'Classic Rock Paper Scissors brought to the browser with clean UI states and computer opponent logic.',
      role: 'Developer',
      category: 'Game',
      start_date: '2023',
      end_date: '2023',
      technologies: ['HTML', 'CSS', 'JavaScript'],
      asset: 'RockPaperScissors.png',
      github_url: 'https://github.com/Papun-pal/ROCK-PAPER-SCISSORS',
      live_url: 'https://papun-pal.github.io/ROCK-PAPER-SCISSORS/',
      is_featured: 0,
    },
    {
      title: 'Tic Tac Toe Game',
      short_description: 'Two-player Tic Tac Toe web app with win detection and clean board reset.',
      description: 'Lightweight interactive game emphasizing clear state transitions and mobile-friendly touch targets.',
      role: 'Developer',
      category: 'Game',
      start_date: '2023',
      end_date: '2023',
      technologies: ['HTML', 'CSS', 'JavaScript'],
      asset: 'TicTacToe.png',
      github_url: 'https://github.com/Papun-pal/tic-toc-toe',
      live_url: 'https://papun-pal.github.io/tic-toc-toe/',
      is_featured: 0,
    },
    {
      title: "Valentine's Day Experience",
      short_description: 'Playful interactive greeting microsite deployed on Netlify.',
      description: 'A creative animated web experience built to experiment with interactive storytelling and playful micro-interactions.',
      role: 'Creator',
      category: 'Creative',
      start_date: '2024',
      end_date: '2024',
      technologies: ['HTML', 'CSS', 'JavaScript'],
      asset: 'Valentine.png',
      github_url: 'https://github.com/Papun-pal/valentine_day',
      live_url: 'https://its-for-you-koyel.netlify.app/',
      is_featured: 0,
    },
    {
      title: 'Propose World',
      short_description: 'Creative single-page web experience exploring expressive UI layouts.',
      description: 'A custom-designed interactive web page built with HTML, CSS, and JavaScript and hosted on Netlify.',
      role: 'Creator',
      category: 'Creative',
      start_date: '2024',
      end_date: '2024',
      technologies: ['HTML', 'CSS', 'JavaScript'],
      asset: 'Proposed.png',
      github_url: 'https://github.com/Papun-pal/ProposeWorld',
      live_url: 'https://starlit-douhua-e0a2b1.netlify.app/',
      is_featured: 0,
    },
  ];

  const certificates = [
    { title: 'Java Full Stack', issuer: 'Wipro', issue_date: '2024', description: 'Comprehensive full-stack development training covering Java, web technologies, and databases.', asset: 'java-fullStack.jpg', credential_url: 'https://cert.diceid.com/cid/9kW9SYvR3f?verify=true' },
    { title: 'Full Stack Web Development', issuer: 'Pinnacle Labs', issue_date: '2024', description: 'Hands-on training in HTML, CSS, React.js, Bootstrap, Tailwind CSS, Node.js, Express.js, and MongoDB.', asset: 'Web.jpg', credential_url: 'https://pinnaclelabs.tech/certificate-verification/?rid=UEwvMjAyNC9PQ1RQMS8wODdQYXB1biBQYWw=' },
    { title: 'Cybersecurity and Its Ten Domains', issuer: 'Coursera', issue_date: '2024', description: 'Covered core cybersecurity principles, risk management, and security best practices.', asset: 'cyber.png', credential_url: 'https://www.coursera.org/account/accomplishments/verify/EMW5EXKAEVWW' },
    { title: 'Web Design for Everybody Capstone', issuer: 'Coursera', issue_date: '2024', description: 'Showcased responsive web design and UX fundamentals in a capstone project.', asset: 'web.png', credential_url: 'https://www.coursera.org/account/accomplishments/verify/JKL5WUCXWM8L' },
    { title: 'Introduction to Front-End Development', issuer: 'Meta / Coursera', issue_date: '2024', description: 'Mastered front-end essentials including HTML, CSS, JavaScript, and UI frameworks.', asset: 'meta.png', credential_url: 'https://www.coursera.org/account/accomplishments/verify/Q3WKBEQYWAH7' },
    { title: 'The Language of Design: Form and Meaning', issuer: 'Coursera', issue_date: '2024', description: 'Explored visual design principles, composition, and communication techniques.', asset: 'language.png', credential_url: 'https://www.coursera.org/account/accomplishments/verify/VLU8FMFE8FWK' },
    { title: 'Introduction to Personal Branding', issuer: 'Coursera', issue_date: '2024', description: 'Learned strategies for building, communicating, and maintaining a strong personal brand.', asset: 'personal.png', credential_url: 'https://www.coursera.org/account/accomplishments/verify/KU9K47J5G6MV' },
    { title: 'Write Your First Novel', issuer: 'Coursera', issue_date: '2024', description: 'Built structured creative writing, plotting, and narrative skills.', asset: 'novel.png', credential_url: 'https://www.coursera.org/account/accomplishments/verify/JJF5YQ7WE9VJ' },
  ];

  // Upload seed assets BEFORE entering the database transaction
  const projectAssets = [];
  for (const p of projects) {
    projectAssets.push(await ensureSeedAsset(p.asset, 'project'));
  }
  const certAssets = [];
  for (const c of certificates) {
    certAssets.push(await ensureSeedAsset(c.asset, 'cert'));
  }

  await db.transaction(async () => {
    await registerSeedMedia(db, heroAsset, 'image');
    await registerSeedMedia(db, aboutAsset, 'image');

    await db.run(
      `INSERT INTO profile (
        id, brand_name, full_name, headline, subheadline, availability_badge,
        short_bio, about_paragraphs, interests, coursework,
        hero_image_url, about_image_url, resume_url, resume_filename,
        email, phone, location, footer_tagline, seo_title, seo_description,
        stats_json, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        1,
        'Papun',
        'Papun Pal',
        'Full-Stack Developer & CSE Engineer',
        'I build fast, thoughtful, and resilient web applications — turning complex problems into clean digital experiences.',
        'Open to Relocation Worldwide',
        'B.Tech Computer Science & Engineering student passionate about Java, JavaScript, React, Node.js, and modern web engineering.',
        JSON.stringify([
          "Hello! I'm Papun Pal — currently living in Bengaluru, Karnataka, India, and originally from Garhbeta, Paschim Medinipur, West Bengal. Born in Bishnupur, Bankura, I pursued my B.Tech in Computer Science and Engineering (CSE) at Budge Budge Institute of Technology.",
          'From an early curiosity about how computers work, I built my foundation at Bankati Primary School and Shyamnagar Sri Ram Krishna Vidyamandir, steadily growing into full-stack software development.',
          "Today I focus on building clean, responsive, and reliable web applications using Java, JavaScript, React.js, Node.js, Express.js, and SQL — aiming to craft software that feels effortless to use. I'm open to relocating anywhere in India or internationally for career growth and the right engineering opportunity.",
        ]),
        'Solving algorithmic challenges on GeeksforGeeks & LeetCode, exploring UI craft, and cooking.',
        'OOP Concepts, DBMS, Data Structures & Algorithms, Web Development',
        heroAsset?.url || '',
        aboutAsset?.url || '',
        'https://drive.google.com/file/d/1R79dVpcpbsX8sE7-YTt5GADQXNJQA77F/view?usp=drive_link',
        'Papun_Pal_Resume.pdf',
        'papunpal100@gmail.com',
        '6295804056',
        'Bengaluru, India',
        'Full-Stack Developer based in Bengaluru, India — open to relocating anywhere in India or internationally.',
        'Papun Pal — Full-Stack Developer & Portfolio',
        'Portfolio of Papun Pal, a Computer Science & Engineering graduate based in Bengaluru, India (open to relocation worldwide), specializing in React, Node.js, Java, and SQL.',
        JSON.stringify([
          { label: 'Years of Learning', value: '4+' },
          { label: 'Projects Built', value: '10+' },
          { label: 'Certifications', value: '8+' },
        ]),
        now,
      ]
    );

    const socials = [
      { id: 'social-github', platform: 'github', label: 'GitHub', url: 'https://github.com/Papun-pal', sort_order: 1 },
      { id: 'social-linkedin', platform: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/papun-pal-247833285/', sort_order: 2 },
      { id: 'social-facebook', platform: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/papun.pal.73', sort_order: 3 },
      { id: 'social-email', platform: 'email', label: 'Email', url: 'mailto:papunpal100@gmail.com', sort_order: 4 },
    ];
    for (const s of socials) {
      await db.run(
        `INSERT INTO social_links (id, platform, label, url, is_published, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, 1, ?, ?, ?)`,
        [s.id, s.platform, s.label, s.url, s.sort_order, now, now]
      );
    }

    const skills = [
      { title: 'Java', category: 'Languages', proficiency: 88, description: 'Object-oriented programming, collections, and backend engineering fundamentals.', link: 'https://drive.google.com/file/d/1HO52L17q8HgK37npu1cSJvUHMgXlQUI-/view' },
      { title: 'JavaScript', category: 'Languages', proficiency: 86, description: 'Modern ES6+ JavaScript for interactive UIs, async APIs, and full-stack logic.', link: 'https://drive.google.com/file/d/1HO52L17q8HgK37npu1cSJvUHMgXlQUI-/view' },
      { title: 'SQL', category: 'Languages', proficiency: 82, description: 'Relational schema design, joins, indexing, and structured data querying.', link: 'https://drive.google.com/file/d/1HO52L17q8HgK37npu1cSJvUHMgXlQUI-/view' },
      { title: 'HTML5', category: 'Frontend', proficiency: 92, description: 'Semantic, accessible document structure and modern web platform APIs.', link: 'https://drive.google.com/file/d/1HO52L17q8HgK37npu1cSJvUHMgXlQUI-/view' },
      { title: 'CSS3', category: 'Frontend', proficiency: 88, description: 'Responsive layouts with Grid, Flexbox, animations, and custom design systems.', link: 'https://drive.google.com/file/d/1HO52L17q8HgK37npu1cSJvUHMgXlQUI-/view' },
      { title: 'React.js', category: 'Frontend', proficiency: 85, description: 'Component architecture, hooks, state management, and fast SPA experiences.', link: 'https://drive.google.com/file/d/1HO52L17q8HgK37npu1cSJvUHMgXlQUI-/view' },
      { title: 'Tailwind CSS', category: 'Frontend', proficiency: 87, description: 'Utility-first styling for crisp, responsive, and maintainable interfaces.', link: 'https://drive.google.com/file/d/1HO52L17q8HgK37npu1cSJvUHMgXlQUI-/view' },
      { title: 'Bootstrap', category: 'Frontend', proficiency: 80, description: 'Rapid prototyping and responsive grid components.', link: 'https://drive.google.com/file/d/1HO52L17q8HgK37npu1cSJvUHMgXlQUI-/view' },
      { title: 'Node.js', category: 'Backend', proficiency: 82, description: 'Server-side JavaScript runtimes, file handling, and REST API services.', link: 'https://drive.google.com/file/d/1HO52L17q8HgK37npu1cSJvUHMgXlQUI-/view' },
      { title: 'Express.js', category: 'Backend', proficiency: 82, description: 'Routing, middleware pipelines, validation, and authentication APIs.', link: 'https://drive.google.com/file/d/1HO52L17q8HgK37npu1cSJvUHMgXlQUI-/view' },
      { title: 'Web Design', category: 'Core Focus', proficiency: 84, description: 'Visual hierarchy, typography, and user-centered interface craft.', link: 'https://drive.google.com/file/d/19cPvQMt5S8QPVRZ_JAahjgAqH1S2KJn1/view?usp=drive_link' },
      { title: 'Full-Stack Development', category: 'Core Focus', proficiency: 84, description: 'Connecting clean frontend interfaces with reliable APIs and databases.', link: 'https://drive.google.com/file/d/1HO52L17q8HgK37npu1cSJvUHMgXlQUI-/view' },
      { title: 'VS Code', category: 'Tools', proficiency: 90, description: 'Daily editor with debugging, Git integration, and linting workflows.', link: '' },
      { title: 'IntelliJ IDEA Ultimate', category: 'Tools', proficiency: 84, description: 'Java development, refactoring, and project diagnostics.', link: '' },
    ];
    for (let idx = 0; idx < skills.length; idx += 1) {
      const sk = skills[idx];
      await db.run(
        `INSERT INTO skills (id, title, category, description, proficiency, link, is_published, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
        [`skill-${idx + 1}`, sk.title, sk.category, sk.description, sk.proficiency, sk.link, idx + 1, now, now]
      );
    }

    for (let idx = 0; idx < projects.length; idx += 1) {
      const p = projects[idx];
      const asset = projectAssets[idx];
      await registerSeedMedia(db, asset, 'image');
      await db.run(
        `INSERT INTO projects (
          id, title, short_description, description, role, category,
          start_date, end_date, technologies_json, image_url, gallery_json,
          github_url, live_url, is_featured, is_published, sort_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, ?, ?, 1, ?, ?, ?)`,
        [
          `proj-${idx + 1}`,
          p.title,
          p.short_description,
          p.description,
          p.role,
          p.category,
          p.start_date,
          p.end_date,
          JSON.stringify(p.technologies),
          asset?.url || '',
          p.github_url,
          p.live_url,
          p.is_featured,
          idx + 1,
          now,
          now,
        ]
      );
    }

    for (let idx = 0; idx < certificates.length; idx += 1) {
      const c = certificates[idx];
      const asset = certAssets[idx];
      await registerSeedMedia(db, asset, 'certificate');
      await db.run(
        `INSERT INTO certificates (
          id, title, issuer, issue_date, description, credential_url, file_url, file_type,
          is_published, sort_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'image', 1, ?, ?, ?)`,
        [`cert-${idx + 1}`, c.title, c.issuer, c.issue_date, c.description, c.credential_url, asset?.url || '', idx + 1, now, now]
      );
    }

    const experiences = [
      {
        id: 'exp-1',
        role: 'Full Stack Web Development Intern',
        company: 'Pinnacle Labs',
        location: 'Remote',
        employment_type: 'Internship',
        start_date: 'Oct 2024',
        end_date: 'Nov 2024',
        is_current: 0,
        description: 'Completed project-based full-stack training building responsive interfaces and RESTful web services.',
        highlights: [
          'Developed full-stack features using React.js, Tailwind CSS, Node.js, Express.js, and MongoDB.',
          'Practiced clean component design, API integration, and responsive layout engineering.',
        ],
        company_url: 'https://pinnaclelabs.tech/',
      },
      {
        id: 'exp-2',
        role: 'Java Full Stack Trainee',
        company: 'Wipro TalentNext',
        location: 'Remote / India',
        employment_type: 'Training Program',
        start_date: '2024',
        end_date: '2024',
        is_current: 0,
        description: 'Completed structured full-stack Java training emphasizing OOP, relational databases, and web application architecture.',
        highlights: [
          'Strengthened core Java, SQL, and web fundamentals through guided labs and assessments.',
        ],
        company_url: 'https://cert.diceid.com/cid/9kW9SYvR3f?verify=true',
      },
    ];
    for (let idx = 0; idx < experiences.length; idx += 1) {
      const ex = experiences[idx];
      await db.run(
        `INSERT INTO experiences (
          id, role, company, location, employment_type, start_date, end_date,
          is_current, description, highlights_json, company_url, is_published, sort_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
        [
          ex.id, ex.role, ex.company, ex.location, ex.employment_type, ex.start_date, ex.end_date,
          ex.is_current, ex.description, JSON.stringify(ex.highlights), ex.company_url, idx + 1, now, now,
        ]
      );
    }

    const education = [
      {
        id: 'edu-1',
        degree: 'B.Tech in Computer Science & Engineering',
        institution: 'Budge Budge Institute of Technology',
        field_of_study: 'Computer Science & Engineering',
        location: 'Kolkata, West Bengal',
        start_date: '2021',
        end_date: '2025',
        grade: '',
        description: 'Coursework in Data Structures & Algorithms, OOP Concepts, Database Management Systems, and Web Development.',
      },
      {
        id: 'edu-2',
        degree: 'Higher Secondary / High School',
        institution: 'Shyamnagar Sri Ram Krishna Vidyamandir',
        field_of_study: 'Science',
        location: 'West Bengal, India',
        start_date: '',
        end_date: '',
        grade: '',
        description: 'Built strong foundations in mathematics, science, and computing.',
      },
      {
        id: 'edu-3',
        degree: 'Primary Schooling',
        institution: 'Bankati Primary School',
        field_of_study: 'General Education',
        location: 'Paschim Medinipur, West Bengal',
        start_date: '',
        end_date: '',
        grade: '',
        description: 'Started my educational journey in Garhbeta, Paschim Medinipur.',
      },
    ];
    for (let idx = 0; idx < education.length; idx += 1) {
      const ed = education[idx];
      await db.run(
        `INSERT INTO education (
          id, degree, institution, field_of_study, location, start_date, end_date, grade, description,
          is_published, sort_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
        [ed.id, ed.degree, ed.institution, ed.field_of_study, ed.location, ed.start_date, ed.end_date, ed.grade, ed.description, idx + 1, now, now]
      );
    }

    const achievements = [
      {
        id: 'ach-1',
        title: 'Published Chrome Extension',
        issuer: 'Chrome Web Store',
        date: '2024',
        description: 'Designed, built, and shipped the Color Picker Tool extension publicly on the Chrome Web Store.',
        link: 'https://chromewebstore.google.com/detail/color-picker-tool/dgcogajmelmpejllojibmkfgiimadekg?hl=en',
      },
      {
        id: 'ach-2',
        title: 'Wipro Java Full Stack Certified',
        issuer: 'Wipro',
        date: '2024',
        description: 'Verified completion of the Java Full Stack developer certification program.',
        link: 'https://cert.diceid.com/cid/9kW9SYvR3f?verify=true',
      },
      {
        id: 'ach-3',
        title: 'Active Problem Solver',
        issuer: 'LeetCode & GeeksforGeeks',
        date: 'Ongoing',
        description: 'Consistently practicing data structures, algorithms, and coding challenges across competitive platforms.',
        link: '',
      },
    ];
    for (let idx = 0; idx < achievements.length; idx += 1) {
      const a = achievements[idx];
      await db.run(
        `INSERT INTO achievements (id, title, issuer, date, description, link, is_published, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
        [a.id, a.title, a.issuer, a.date, a.description, a.link, idx + 1, now, now]
      );
    }

    const navItems = [
      { id: 'nav-home', label: 'Home', href: '#home', is_cta: 0, sort_order: 1 },
      { id: 'nav-about', label: 'About', href: '#about', is_cta: 0, sort_order: 2 },
      { id: 'nav-skills', label: 'Skills', href: '#skills', is_cta: 0, sort_order: 3 },
      { id: 'nav-projects', label: 'Projects', href: '#projects', is_cta: 0, sort_order: 4 },
      { id: 'nav-experience', label: 'Journey', href: '#experience', is_cta: 0, sort_order: 5 },
      { id: 'nav-certificates', label: 'Certificates', href: '#certificates', is_cta: 0, sort_order: 6 },
      { id: 'nav-contact', label: 'Connect', href: '#contact', is_cta: 1, sort_order: 7 },
    ];
    for (const n of navItems) {
      await db.run(
        `INSERT INTO nav_items (id, label, href, is_cta, is_published, sort_order, updated_at)
         VALUES (?, ?, ?, ?, 1, ?, ?)`,
        [n.id, n.label, n.href, n.is_cta, n.sort_order, now]
      );
    }

    const sections = [
      { key: 'hero', eyebrow: 'Portfolio', title: 'Introduction', subtitle: '', is_visible: 1, sort_order: 1 },
      { key: 'about', eyebrow: 'Profile', title: 'About Me', subtitle: 'Background, mindset, and what drives my engineering work.', is_visible: 1, sort_order: 2 },
      { key: 'skills', eyebrow: 'Capabilities', title: 'Skills & Tools', subtitle: 'Core languages, frameworks, and tools I build with daily.', is_visible: 1, sort_order: 3 },
      { key: 'projects', eyebrow: 'Selected Work', title: 'Featured Projects', subtitle: 'A curated showcase of web applications, utilities, and experiments.', is_visible: 1, sort_order: 4 },
      { key: 'experience', eyebrow: 'Timeline', title: 'Experience & Education', subtitle: 'Training, internships, and academic milestones.', is_visible: 1, sort_order: 5 },
      { key: 'certificates', eyebrow: 'Credentials', title: 'Certificates', subtitle: 'Verified courses and technical training.', is_visible: 1, sort_order: 6 },
      { key: 'highlights', eyebrow: 'Recognition', title: 'Achievements & Testimonials', subtitle: 'Milestones and words from people I have worked with.', is_visible: 1, sort_order: 7 },
      { key: 'contact', eyebrow: 'Get in Touch', title: "Let's Build Something Together", subtitle: "Have a project, role, or idea in mind? I'd love to hear from you.", is_visible: 1, sort_order: 8 },
    ];
    for (const sec of sections) {
      await db.run(
        `INSERT INTO home_sections (key, title, eyebrow, subtitle, is_visible, sort_order, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [sec.key, sec.title, sec.eyebrow, sec.subtitle, sec.is_visible, sec.sort_order, now]
      );
    }
  });

  console.log('[db:seed] Seeded portfolio with existing profile, skills, projects, certificates, experience, education, achievements, navigation, and homepage sections.');
}

if (require.main === module) {
  seedPortfolio()
    .catch((err) => {
      console.error('[db:seed] Failed:', err.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await closeDb();
    });
}

module.exports = { seedPortfolio };
