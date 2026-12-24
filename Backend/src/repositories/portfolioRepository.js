const crypto = require('node:crypto');
const { getDb } = require('../db');

function parseJson(raw, fallback) {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function toBool(v) {
  return Boolean(Number(v));
}

function mapProfile(row) {
  if (!row) return null;
  return {
    brandName: row.brand_name,
    fullName: row.full_name,
    headline: row.headline,
    subheadline: row.subheadline,
    availabilityBadge: row.availability_badge,
    shortBio: row.short_bio,
    aboutParagraphs: parseJson(row.about_paragraphs, []),
    interests: row.interests,
    coursework: row.coursework,
    heroImageUrl: row.hero_image_url,
    aboutImageUrl: row.about_image_url,
    resumeUrl: row.resume_url,
    resumeFilename: row.resume_filename,
    email: row.email,
    phone: row.phone,
    location: row.location,
    footerTagline: row.footer_tagline,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    stats: parseJson(row.stats_json, []),
    updatedAt: row.updated_at,
  };
}

const ENTITY_CONFIG = {
  socialLinks: {
    table: 'social_links',
    columns: ['platform', 'label', 'url', 'is_published', 'sort_order'],
    mapRow: (r) => ({
      id: r.id,
      platform: r.platform,
      label: r.label,
      url: r.url,
      isPublished: toBool(r.is_published),
      sortOrder: r.sort_order,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }),
    toDb: (d) => ({
      platform: d.platform,
      label: d.label,
      url: d.url,
      is_published: d.isPublished ? 1 : 0,
      sort_order: d.sortOrder ?? 0,
    }),
  },
  skills: {
    table: 'skills',
    columns: ['title', 'category', 'description', 'proficiency', 'link', 'is_published', 'sort_order'],
    mapRow: (r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      description: r.description,
      proficiency: r.proficiency,
      link: r.link,
      isPublished: toBool(r.is_published),
      sortOrder: r.sort_order,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }),
    toDb: (d) => ({
      title: d.title,
      category: d.category || 'Technical',
      description: d.description || '',
      proficiency: d.proficiency ?? 80,
      link: d.link || '',
      is_published: d.isPublished ? 1 : 0,
      sort_order: d.sortOrder ?? 0,
    }),
  },
  experiences: {
    table: 'experiences',
    columns: [
      'role', 'company', 'location', 'employment_type', 'start_date', 'end_date',
      'is_current', 'description', 'highlights_json', 'company_url', 'is_published', 'sort_order',
    ],
    mapRow: (r) => ({
      id: r.id,
      role: r.role,
      company: r.company,
      location: r.location,
      employmentType: r.employment_type,
      startDate: r.start_date,
      endDate: r.end_date,
      isCurrent: toBool(r.is_current),
      description: r.description,
      highlights: parseJson(r.highlights_json, []),
      companyUrl: r.company_url,
      isPublished: toBool(r.is_published),
      sortOrder: r.sort_order,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }),
    toDb: (d) => ({
      role: d.role,
      company: d.company,
      location: d.location || '',
      employment_type: d.employmentType || '',
      start_date: d.startDate || '',
      end_date: d.endDate || '',
      is_current: d.isCurrent ? 1 : 0,
      description: d.description || '',
      highlights_json: JSON.stringify(d.highlights || []),
      company_url: d.companyUrl || '',
      is_published: d.isPublished ? 1 : 0,
      sort_order: d.sortOrder ?? 0,
    }),
  },
  education: {
    table: 'education',
    columns: [
      'degree', 'institution', 'field_of_study', 'location', 'start_date', 'end_date',
      'grade', 'description', 'is_published', 'sort_order',
    ],
    mapRow: (r) => ({
      id: r.id,
      degree: r.degree,
      institution: r.institution,
      fieldOfStudy: r.field_of_study,
      location: r.location,
      startDate: r.start_date,
      endDate: r.end_date,
      grade: r.grade,
      description: r.description,
      isPublished: toBool(r.is_published),
      sortOrder: r.sort_order,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }),
    toDb: (d) => ({
      degree: d.degree,
      institution: d.institution,
      field_of_study: d.fieldOfStudy || '',
      location: d.location || '',
      start_date: d.startDate || '',
      end_date: d.endDate || '',
      grade: d.grade || '',
      description: d.description || '',
      is_published: d.isPublished ? 1 : 0,
      sort_order: d.sortOrder ?? 0,
    }),
  },
  projects: {
    table: 'projects',
    columns: [
      'title', 'short_description', 'description', 'role', 'category', 'start_date', 'end_date',
      'technologies_json', 'image_url', 'gallery_json', 'github_url', 'live_url',
      'is_featured', 'is_published', 'sort_order',
    ],
    mapRow: (r) => ({
      id: r.id,
      title: r.title,
      shortDescription: r.short_description,
      description: r.description,
      role: r.role,
      category: r.category,
      startDate: r.start_date,
      endDate: r.end_date,
      technologies: parseJson(r.technologies_json, []),
      imageUrl: r.image_url,
      gallery: parseJson(r.gallery_json, []),
      githubUrl: r.github_url,
      liveUrl: r.live_url,
      isFeatured: toBool(r.is_featured),
      isPublished: toBool(r.is_published),
      sortOrder: r.sort_order,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }),
    toDb: (d) => ({
      title: d.title,
      short_description: d.shortDescription || '',
      description: d.description || '',
      role: d.role || '',
      category: d.category || 'Web App',
      start_date: d.startDate || '',
      end_date: d.endDate || '',
      technologies_json: JSON.stringify(d.technologies || []),
      image_url: d.imageUrl || '',
      gallery_json: JSON.stringify(d.gallery || []),
      github_url: d.githubUrl || '',
      live_url: d.liveUrl || '',
      is_featured: d.isFeatured ? 1 : 0,
      is_published: d.isPublished ? 1 : 0,
      sort_order: d.sortOrder ?? 0,
    }),
  },
  certificates: {
    table: 'certificates',
    columns: [
      'title', 'issuer', 'issue_date', 'description', 'credential_url',
      'file_url', 'file_type', 'is_published', 'sort_order',
    ],
    mapRow: (r) => ({
      id: r.id,
      title: r.title,
      issuer: r.issuer,
      issueDate: r.issue_date,
      description: r.description,
      credentialUrl: r.credential_url,
      fileUrl: r.file_url,
      fileType: r.file_type,
      isPublished: toBool(r.is_published),
      sortOrder: r.sort_order,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }),
    toDb: (d) => ({
      title: d.title,
      issuer: d.issuer,
      issue_date: d.issueDate || '',
      description: d.description || '',
      credential_url: d.credentialUrl || '',
      file_url: d.fileUrl || '',
      file_type: d.fileType || (d.fileUrl?.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image'),
      is_published: d.isPublished ? 1 : 0,
      sort_order: d.sortOrder ?? 0,
    }),
  },
  testimonials: {
    table: 'testimonials',
    columns: ['author_name', 'author_role', 'organization', 'quote', 'avatar_url', 'is_published', 'sort_order'],
    mapRow: (r) => ({
      id: r.id,
      authorName: r.author_name,
      authorRole: r.author_role,
      organization: r.organization,
      quote: r.quote,
      avatarUrl: r.avatar_url,
      isPublished: toBool(r.is_published),
      sortOrder: r.sort_order,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }),
    toDb: (d) => ({
      author_name: d.authorName,
      author_role: d.authorRole || '',
      organization: d.organization || '',
      quote: d.quote,
      avatar_url: d.avatarUrl || '',
      is_published: d.isPublished ? 1 : 0,
      sort_order: d.sortOrder ?? 0,
    }),
  },
  achievements: {
    table: 'achievements',
    columns: ['title', 'issuer', 'date', 'description', 'link', 'is_published', 'sort_order'],
    mapRow: (r) => ({
      id: r.id,
      title: r.title,
      issuer: r.issuer,
      date: r.date,
      description: r.description,
      link: r.link,
      isPublished: toBool(r.is_published),
      sortOrder: r.sort_order,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }),
    toDb: (d) => ({
      title: d.title,
      issuer: d.issuer || '',
      date: d.date || '',
      description: d.description || '',
      link: d.link || '',
      is_published: d.isPublished ? 1 : 0,
      sort_order: d.sortOrder ?? 0,
    }),
  },
  navItems: {
    table: 'nav_items',
    columns: ['label', 'href', 'is_cta', 'is_published', 'sort_order'],
    noCreatedAt: true,
    mapRow: (r) => ({
      id: r.id,
      label: r.label,
      href: r.href,
      isCta: toBool(r.is_cta),
      isPublished: toBool(r.is_published),
      sortOrder: r.sort_order,
      updatedAt: r.updated_at,
    }),
    toDb: (d) => ({
      label: d.label,
      href: d.href,
      is_cta: d.isCta ? 1 : 0,
      is_published: d.isPublished ? 1 : 0,
      sort_order: d.sortOrder ?? 0,
    }),
  },
};

function getEntityConfig(entity) {
  const cfg = ENTITY_CONFIG[entity];
  if (!cfg) {
    throw new Error(`Unknown entity: ${entity}`);
  }
  return cfg;
}

const portfolioRepository = {
  // ---------------- Profile ----------------
  async getProfile() {
    const db = getDb();
    return mapProfile(await db.get('SELECT * FROM profile WHERE id = 1'));
  },

  async updateProfile(data) {
    const db = getDb();
    const now = new Date().toISOString();
    const existing = await this.getProfile();
    if (!existing) {
      throw new Error('Profile row missing. Run database seed first.');
    }

    await db.run(
      `UPDATE profile SET
        brand_name = ?, full_name = ?, headline = ?, subheadline = ?,
        availability_badge = ?, short_bio = ?, about_paragraphs = ?,
        interests = ?, coursework = ?, hero_image_url = ?, about_image_url = ?,
        resume_url = ?, resume_filename = ?, email = ?, phone = ?, location = ?,
        footer_tagline = ?, seo_title = ?, seo_description = ?, stats_json = ?,
        updated_at = ?
       WHERE id = 1`,
      [
        data.brandName,
        data.fullName,
        data.headline,
        data.subheadline || '',
        data.availabilityBadge || '',
        data.shortBio || '',
        JSON.stringify(data.aboutParagraphs || []),
        data.interests || '',
        data.coursework || '',
        data.heroImageUrl || '',
        data.aboutImageUrl || '',
        data.resumeUrl || '',
        data.resumeFilename || '',
        data.email || '',
        data.phone || '',
        data.location || '',
        data.footerTagline || '',
        data.seoTitle || '',
        data.seoDescription || '',
        JSON.stringify(data.stats || []),
        now,
      ]
    );
    return this.getProfile();
  },

  // ---------------- Generic CRUD for ordered content tables ----------------
  async list(entity, { publishedOnly = false } = {}) {
    const db = getDb();
    const cfg = getEntityConfig(entity);
    const where = publishedOnly ? 'WHERE is_published = 1' : '';
    const orderBy = cfg.noCreatedAt
      ? 'ORDER BY sort_order ASC, id ASC'
      : 'ORDER BY sort_order ASC, created_at ASC, id ASC';
    const rows = await db.all(`SELECT * FROM ${cfg.table} ${where} ${orderBy}`);
    return rows.map(cfg.mapRow);
  },

  async getById(entity, id) {
    const db = getDb();
    const cfg = getEntityConfig(entity);
    const row = await db.get(`SELECT * FROM ${cfg.table} WHERE id = ?`, [id]);
    return row ? cfg.mapRow(row) : null;
  },

  async create(entity, data) {
    const db = getDb();
    const cfg = getEntityConfig(entity);
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const maxRow = await db.get(`SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM ${cfg.table}`);
    const nextOrder = Number(maxRow?.max_order || 0) + 1;
    const mapped = cfg.toDb({ ...data, sortOrder: data.sortOrder ?? nextOrder });

    const cols = ['id', ...cfg.columns, ...(cfg.noCreatedAt ? ['updated_at'] : ['created_at', 'updated_at'])];
    const placeholders = cols.map(() => '?').join(', ');
    const vals = [id, ...cfg.columns.map((c) => mapped[c]), ...(cfg.noCreatedAt ? [now] : [now, now])];

    await db.run(`INSERT INTO ${cfg.table} (${cols.join(', ')}) VALUES (${placeholders})`, vals);
    return this.getById(entity, id);
  },

  async update(entity, id, data) {
    const db = getDb();
    const cfg = getEntityConfig(entity);
    const existing = await this.getById(entity, id);
    if (!existing) return null;

    const now = new Date().toISOString();
    const mapped = cfg.toDb({ ...existing, ...data, sortOrder: data.sortOrder ?? existing.sortOrder });
    const sets = [...cfg.columns.map((c) => `${c} = ?`), 'updated_at = ?'];
    const vals = [...cfg.columns.map((c) => mapped[c]), now, id];

    await db.run(`UPDATE ${cfg.table} SET ${sets.join(', ')} WHERE id = ?`, vals);
    return this.getById(entity, id);
  },

  async remove(entity, id) {
    const db = getDb();
    const cfg = getEntityConfig(entity);
    const result = await db.run(`DELETE FROM ${cfg.table} WHERE id = ?`, [id]);
    return result.changes > 0;
  },

  async reorder(entity, ids) {
    const db = getDb();
    const cfg = getEntityConfig(entity);
    const now = new Date().toISOString();
    await db.transaction(async () => {
      for (let idx = 0; idx < ids.length; idx += 1) {
        await db.run(`UPDATE ${cfg.table} SET sort_order = ?, updated_at = ? WHERE id = ?`, [
          idx + 1,
          now,
          ids[idx],
        ]);
      }
    });
    return this.list(entity);
  },

  // ---------------- Homepage Sections ----------------
  async listSections({ visibleOnly = false } = {}) {
    const db = getDb();
    const where = visibleOnly ? 'WHERE is_visible = 1' : '';
    const rows = await db.all(`SELECT * FROM home_sections ${where} ORDER BY sort_order ASC`);
    return rows.map((r) => ({
      key: r.key,
      title: r.title,
      eyebrow: r.eyebrow,
      subtitle: r.subtitle,
      isVisible: toBool(r.is_visible),
      sortOrder: r.sort_order,
      updatedAt: r.updated_at,
    }));
  },

  async updateSections(sections) {
    const db = getDb();
    const now = new Date().toISOString();
    await db.transaction(async () => {
      for (let idx = 0; idx < sections.length; idx += 1) {
        const sec = sections[idx];
        await db.run(
          `UPDATE home_sections SET title = ?, eyebrow = ?, subtitle = ?, is_visible = ?, sort_order = ?, updated_at = ?
           WHERE key = ?`,
          [sec.title, sec.eyebrow || '', sec.subtitle || '', sec.isVisible ? 1 : 0, idx + 1, now, sec.key]
        );
      }
    });
    return this.listSections();
  },

  // ---------------- Public Payload (NO private data or drafts) ----------------
  async getPublicPortfolio() {
    const stripPrivate = (item) => {
      const { createdAt, updatedAt, isPublished, ...rest } = item;
      return rest;
    };
    const [
      profile,
      socialLinks,
      skills,
      experiences,
      education,
      projects,
      certificates,
      testimonials,
      achievements,
      navItems,
      sections,
    ] = await Promise.all([
      this.getProfile(),
      this.list('socialLinks', { publishedOnly: true }),
      this.list('skills', { publishedOnly: true }),
      this.list('experiences', { publishedOnly: true }),
      this.list('education', { publishedOnly: true }),
      this.list('projects', { publishedOnly: true }),
      this.list('certificates', { publishedOnly: true }),
      this.list('testimonials', { publishedOnly: true }),
      this.list('achievements', { publishedOnly: true }),
      this.list('navItems', { publishedOnly: true }),
      this.listSections({ visibleOnly: true }),
    ]);

    const safeProfile = profile ? (({ updatedAt, ...rest }) => rest)(profile) : null;

    return {
      profile: safeProfile,
      socialLinks: socialLinks.map(stripPrivate),
      skills: skills.map(stripPrivate),
      experiences: experiences.map(stripPrivate),
      education: education.map(stripPrivate),
      projects: projects.map(stripPrivate),
      certificates: certificates.map(stripPrivate),
      testimonials: testimonials.map(stripPrivate),
      achievements: achievements.map(stripPrivate),
      navItems: navItems.map(({ updatedAt, isPublished, ...rest }) => rest),
      sections: sections.map(({ updatedAt, ...rest }) => rest),
    };
  },

  // ---------------- Dashboard Summary ----------------
  async getAdminSummary() {
    const db = getDb();
    const stats = async (table) => {
      const row = await db.get(
        `SELECT COUNT(*) AS total, SUM(CASE WHEN is_published = 1 THEN 1 ELSE 0 END) AS published FROM ${table}`
      );
      return {
        total: Number(row?.total || 0),
        published: Number(row?.published || 0),
        drafts: Number(row?.total || 0) - Number(row?.published || 0),
      };
    };

    const [
      projects,
      skills,
      certificates,
      experiences,
      education,
      testimonials,
      achievements,
      socialLinks,
      unreadRow,
      totalMsgRow,
      totalSubRow,
      totalMediaRow,
      featuredRow,
    ] = await Promise.all([
      stats('projects'),
      stats('skills'),
      stats('certificates'),
      stats('experiences'),
      stats('education'),
      stats('testimonials'),
      stats('achievements'),
      stats('social_links'),
      db.get('SELECT COUNT(*) AS count FROM contact_messages WHERE is_read = 0'),
      db.get('SELECT COUNT(*) AS count FROM contact_messages'),
      db.get('SELECT COUNT(*) AS count FROM newsletter_subscribers'),
      db.get('SELECT COUNT(*) AS count FROM media_files'),
      db.get('SELECT COUNT(*) AS count FROM projects WHERE is_featured = 1'),
    ]);

    return {
      projects,
      skills,
      certificates,
      experiences,
      education,
      testimonials,
      achievements,
      socialLinks,
      unreadMessages: Number(unreadRow?.count || 0),
      totalMessages: Number(totalMsgRow?.count || 0),
      totalSubscribers: Number(totalSubRow?.count || 0),
      totalMedia: Number(totalMediaRow?.count || 0),
      featuredProjects: Number(featuredRow?.count || 0),
    };
  },

  // ---------------- Contact Messages & Newsletter ----------------
  async createContactMessage({ name, email, subject = '', message, emailed = false }) {
    const db = getDb();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await db.run(
      `INSERT INTO contact_messages (id, name, email, subject, message, is_read, emailed, created_at)
       VALUES (?, ?, ?, ?, ?, 0, ?, ?)`,
      [id, name, email, subject, message, emailed ? 1 : 0, now]
    );
    return { id, name, email, subject, message, isRead: false, emailed, createdAt: now };
  },

  async listContactMessages() {
    const db = getDb();
    const rows = await db.all('SELECT * FROM contact_messages ORDER BY created_at DESC');
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      subject: r.subject,
      message: r.message,
      isRead: toBool(r.is_read),
      emailed: toBool(r.emailed),
      createdAt: r.created_at,
    }));
  },

  async markMessageRead(id, isRead = true) {
    const db = getDb();
    const result = await db.run('UPDATE contact_messages SET is_read = ? WHERE id = ?', [isRead ? 1 : 0, id]);
    return result.changes > 0;
  },

  async deleteContactMessage(id) {
    const db = getDb();
    const result = await db.run('DELETE FROM contact_messages WHERE id = ?', [id]);
    return result.changes > 0;
  },

  async addSubscriber(email) {
    const db = getDb();
    const normalized = email.trim().toLowerCase();
    const existing = await db.get('SELECT id FROM newsletter_subscribers WHERE LOWER(email) = ?', [normalized]);
    if (existing) {
      return { alreadySubscribed: true, email: normalized };
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await db.run('INSERT INTO newsletter_subscribers (id, email, created_at) VALUES (?, ?, ?)', [
      id,
      normalized,
      now,
    ]);
    return { alreadySubscribed: false, id, email: normalized, createdAt: now };
  },

  async listSubscribers() {
    const db = getDb();
    return db.all('SELECT id, email, created_at AS "createdAt" FROM newsletter_subscribers ORDER BY created_at DESC');
  },

  async deleteSubscriber(id) {
    const db = getDb();
    const result = await db.run('DELETE FROM newsletter_subscribers WHERE id = ?', [id]);
    return result.changes > 0;
  },

  // ---------------- Media Files ----------------
  async recordMediaFile({ filename, originalName, mimeType, sizeBytes, category, url }) {
    const db = getDb();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await db.run(
      `INSERT INTO media_files (id, filename, original_name, mime_type, size_bytes, category, url, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, filename, originalName, mimeType, sizeBytes, category, url, now]
    );
    return { id, filename, originalName, mimeType, sizeBytes, category, url, createdAt: now };
  },

  async listMediaFiles() {
    const db = getDb();
    const rows = await db.all('SELECT * FROM media_files ORDER BY created_at DESC');
    return rows.map((r) => ({
      id: r.id,
      filename: r.filename,
      originalName: r.original_name,
      mimeType: r.mime_type,
      sizeBytes: r.size_bytes,
      category: r.category,
      url: r.url,
      createdAt: r.created_at,
    }));
  },

  async findMediaById(id) {
    const db = getDb();
    const r = await db.get('SELECT * FROM media_files WHERE id = ?', [id]);
    if (!r) return null;
    return {
      id: r.id,
      filename: r.filename,
      originalName: r.original_name,
      mimeType: r.mime_type,
      sizeBytes: r.size_bytes,
      category: r.category,
      url: r.url,
      createdAt: r.created_at,
    };
  },

  async findMediaByUrl(url) {
    const db = getDb();
    return db.get('SELECT * FROM media_files WHERE url = ?', [url]);
  },

  async deleteMediaRecord(id) {
    const db = getDb();
    const result = await db.run('DELETE FROM media_files WHERE id = ?', [id]);
    return result.changes > 0;
  },
};

module.exports = { portfolioRepository, ENTITY_CONFIG };
