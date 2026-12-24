const express = require('express');
const { portfolioRepository } = require('../repositories/portfolioRepository');
const { sendContactNotification } = require('../services/emailService');
const { contactRateLimiter } = require('../middleware/rateLimit');
const { contactSchema, newsletterSchema, parseOrThrow } = require('../validation/schemas');

const router = express.Router();

// Public read endpoint — ONLY published content, no private/admin fields
router.get('/portfolio', async (_req, res, next) => {
  try {
    const data = await portfolioRepository.getPublicPortfolio();
    res.setHeader('Cache-Control', 'no-store');
    res.json(data);
  } catch (err) {
    next(err);
  }
});

async function handleContactSubmission(req, res, next) {
  try {
    const payload = parseOrThrow(contactSchema, req.body);
    let emailed = false;
    try {
      const emailResult = await sendContactNotification(payload);
      emailed = emailResult.sent;
    } catch (emailErr) {
      console.warn('[contact:email] Failed to send SMTP email (message still saved to DB):', emailErr.message);
    }

    await portfolioRepository.createContactMessage({
      ...payload,
      emailed,
    });

    res.status(201).json({
      ok: true,
      emailed,
      message: emailed
        ? 'Message received and emailed successfully!'
        : 'Message saved successfully! I will get back to you soon.',
    });
  } catch (err) {
    next(err);
  }
}

router.post('/contact', contactRateLimiter, handleContactSubmission);

router.post('/newsletter', contactRateLimiter, async (req, res, next) => {
  try {
    const { email } = parseOrThrow(newsletterSchema, req.body);
    const result = await portfolioRepository.addSubscriber(email);
    res.status(result.alreadySubscribed ? 200 : 201).json({
      ok: true,
      alreadySubscribed: result.alreadySubscribed,
      message: result.alreadySubscribed
        ? 'You are already subscribed!'
        : 'Thanks for subscribing to updates.',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = { publicRouter: router, handleContactSubmission };
