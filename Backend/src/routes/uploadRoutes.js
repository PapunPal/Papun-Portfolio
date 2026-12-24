const express = require('express');
const multer = require('multer');
const env = require('../config/env');
const { requireAdmin } = require('../middleware/auth');
const { storageService } = require('../services/storageService');
const { portfolioRepository } = require('../repositories/portfolioRepository');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: Math.max(env.maxImageBytes, env.maxFileBytes),
    files: 1,
  },
});

router.use(requireAdmin);

router.get('/', async (_req, res, next) => {
  try {
    res.json({ files: await portfolioRepository.listMediaFiles() });
  } catch (err) {
    next(err);
  }
});

router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please select a file to upload.' });
    }

    const rawPurpose = String(req.body?.purpose || 'image').toLowerCase();
    const purpose = ['image', 'resume', 'certificate'].includes(rawPurpose) ? rawPurpose : 'image';

    const saved = await storageService.validateAndSave({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      purpose,
    });

    const record = await portfolioRepository.recordMediaFile({
      filename: saved.filename,
      originalName: saved.originalName,
      mimeType: saved.mimeType,
      sizeBytes: saved.sizeBytes,
      category: purpose === 'image' ? 'image' : purpose,
      url: saved.url,
    });

    return res.status(201).json({
      file: {
        ...record,
        fileType: saved.fileType,
      },
      message: 'File uploaded successfully.',
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const file = await portfolioRepository.findMediaById(req.params.id);
    if (!file) {
      return res.status(404).json({ error: 'File not found.' });
    }
    await storageService.removeFile(file.filename);
    await portfolioRepository.deleteMediaRecord(file.id);
    return res.json({ ok: true, message: 'File removed.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
