const express = require('express');
const { portfolioRepository } = require('../repositories/portfolioRepository');
const { requireAdmin } = require('../middleware/auth');
const { isEmailConfigured } = require('../services/emailService');
const {
  profileSchema,
  sectionsSchema,
  reorderSchema,
  ENTITY_SCHEMAS,
  parseOrThrow,
} = require('../validation/schemas');

const router = express.Router();

// Protect EVERY route under /api/admin
router.use(requireAdmin);

router.get('/summary', async (_req, res, next) => {
  try {
    const summary = await portfolioRepository.getAdminSummary();
    res.json({
      ...summary,
      smtpConfigured: isEmailConfigured(),
    });
  } catch (err) {
    next(err);
  }
});

// Profile
router.get('/profile', async (_req, res, next) => {
  try {
    res.json({ profile: await portfolioRepository.getProfile() });
  } catch (err) {
    next(err);
  }
});

router.put('/profile', async (req, res, next) => {
  try {
    const data = parseOrThrow(profileSchema, req.body);
    const profile = await portfolioRepository.updateProfile(data);
    res.json({ profile, message: 'Profile saved successfully.' });
  } catch (err) {
    next(err);
  }
});

// Homepage sections (visibility, labels, order)
router.get('/sections', async (_req, res, next) => {
  try {
    res.json({ sections: await portfolioRepository.listSections() });
  } catch (err) {
    next(err);
  }
});

router.put('/sections', async (req, res, next) => {
  try {
    const { sections } = parseOrThrow(sectionsSchema, req.body);
    const updated = await portfolioRepository.updateSections(sections);
    res.json({ sections: updated, message: 'Homepage sections updated.' });
  } catch (err) {
    next(err);
  }
});

// Contact messages inbox
router.get('/messages', async (_req, res, next) => {
  try {
    res.json({ messages: await portfolioRepository.listContactMessages() });
  } catch (err) {
    next(err);
  }
});

router.patch('/messages/:id', async (req, res, next) => {
  try {
    const isRead = Boolean(req.body?.isRead);
    const updated = await portfolioRepository.markMessageRead(req.params.id, isRead);
    if (!updated) return res.status(404).json({ error: 'Message not found.' });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.delete('/messages/:id', async (req, res, next) => {
  try {
    const deleted = await portfolioRepository.deleteContactMessage(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Message not found.' });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

// Newsletter subscribers
router.get('/subscribers', async (_req, res, next) => {
  try {
    res.json({ subscribers: await portfolioRepository.listSubscribers() });
  } catch (err) {
    next(err);
  }
});

router.delete('/subscribers/:id', async (req, res, next) => {
  try {
    const deleted = await portfolioRepository.deleteSubscriber(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Subscriber not found.' });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

// Map URL slugs to repository entity keys
const COLLECTION_MAP = {
  'social-links': 'socialLinks',
  skills: 'skills',
  experiences: 'experiences',
  education: 'education',
  projects: 'projects',
  certificates: 'certificates',
  testimonials: 'testimonials',
  achievements: 'achievements',
  'nav-items': 'navItems',
};

for (const [slug, entity] of Object.entries(COLLECTION_MAP)) {
  const schema = ENTITY_SCHEMAS[entity];

  router.get(`/${slug}`, async (_req, res, next) => {
    try {
      res.json({ items: await portfolioRepository.list(entity) });
    } catch (err) {
      next(err);
    }
  });

  router.post(`/${slug}`, async (req, res, next) => {
    try {
      const data = parseOrThrow(schema, req.body);
      const item = await portfolioRepository.create(entity, data);
      res.status(201).json({ item, message: 'Created successfully.' });
    } catch (err) {
      next(err);
    }
  });

  router.put(`/${slug}/reorder`, async (req, res, next) => {
    try {
      const { ids } = parseOrThrow(reorderSchema, req.body);
      const items = await portfolioRepository.reorder(entity, ids);
      res.json({ items, message: 'Order updated.' });
    } catch (err) {
      next(err);
    }
  });

  router.put(`/${slug}/:id`, async (req, res, next) => {
    try {
      const data = parseOrThrow(schema, req.body);
      const item = await portfolioRepository.update(entity, req.params.id, data);
      if (!item) return res.status(404).json({ error: 'Item not found.' });
      return res.json({ item, message: 'Saved successfully.' });
    } catch (err) {
      return next(err);
    }
  });

  router.delete(`/${slug}/:id`, async (req, res, next) => {
    try {
      const deleted = await portfolioRepository.remove(entity, req.params.id);
      if (!deleted) return res.status(404).json({ error: 'Item not found.' });
      return res.json({ ok: true, message: 'Deleted permanently.' });
    } catch (err) {
      return next(err);
    }
  });
}

module.exports = router;
