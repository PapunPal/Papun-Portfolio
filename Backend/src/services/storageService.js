const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const env = require('../config/env');

const ALLOWED_TYPES = {
  image: {
    exts: ['.jpg', '.jpeg', '.png', '.webp', '.avif'],
    mimes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    maxBytes: env.maxImageBytes,
  },
  document: {
    exts: ['.pdf'],
    mimes: ['application/pdf'],
    maxBytes: env.maxFileBytes,
  },
  certificate: {
    exts: ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.pdf'],
    mimes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf'],
    maxBytes: env.maxFileBytes,
  },
};

/**
 * Verifies file magic bytes so renamed scripts/executables are rejected.
 */
function detectMagicType(buffer) {
  if (!buffer || buffer.length < 12) return null;

  // PDF: %PDF-
  if (buffer.slice(0, 5).toString('ascii') === '%PDF-') return 'pdf';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'png';
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpeg';
  // WEBP: RIFF....WEBP
  if (
    buffer.slice(0, 4).toString('ascii') === 'RIFF' &&
    buffer.slice(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  // AVIF: ....ftypavif / ftypavis
  if (buffer.slice(4, 8).toString('ascii') === 'ftyp') {
    const brand = buffer.slice(8, 12).toString('ascii');
    if (brand === 'avif' || brand === 'avis' || brand === 'mif1') return 'avif';
  }

  return null;
}

const CANONICAL_EXT = {
  jpeg: '.jpg',
  png: '.png',
  webp: '.webp',
  avif: '.avif',
  pdf: '.pdf',
};

const CANONICAL_MIME = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
  pdf: 'application/pdf',
};

let supabaseClient = null;

function getSupabaseClient() {
  if (supabaseClient) return supabaseClient;
  if (!env.supabaseUrl || !env.supabaseServiceRoleKey) {
    throw new Error(
      'SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required when STORAGE_DRIVER="supabase".'
    );
  }
  const { createClient } = require('@supabase/supabase-js');
  supabaseClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  return supabaseClient;
}

function ensureUploadDir() {
  if (!fs.existsSync(env.uploadDir)) {
    fs.mkdirSync(env.uploadDir, { recursive: true });
  }
}

function getSupabasePublicUrl(filename) {
  const supabase = getSupabaseClient();
  const { data } = supabase.storage
    .from(env.supabaseStorageBucket)
    .getPublicUrl(filename);
  return data.publicUrl;
}

async function uploadToSupabase({ filename, buffer, mimeType, upsert = false }) {
  const supabase = getSupabaseClient();
  const { error } = await supabase.storage
    .from(env.supabaseStorageBucket)
    .upload(filename, buffer, {
      contentType: mimeType,
      cacheControl: '86400',
      upsert,
    });

  if (error) {
    const err = new Error(`Supabase Storage upload failed: ${error.message}`);
    err.status = 502;
    throw err;
  }

  return getSupabasePublicUrl(filename);
}

/**
 * Storage service abstraction supporting both `local` disk and `supabase` Storage.
 */
const storageService = {
  async uploadBuffer({ filename, buffer, mimeType, upsert = false }) {
    const safeName = path.basename(filename);
    if (!safeName || safeName !== filename || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
      const err = new Error('Invalid filename.');
      err.status = 400;
      throw err;
    }

    if (env.storageDriver === 'supabase') {
      return uploadToSupabase({ filename: safeName, buffer, mimeType, upsert });
    }

    ensureUploadDir();
    const targetPath = path.resolve(env.uploadDir, safeName);
    if (!targetPath.startsWith(env.uploadDir + path.sep)) {
      const err = new Error('Invalid upload path.');
      err.status = 400;
      throw err;
    }
    fs.writeFileSync(targetPath, buffer);
    return `/uploads/${safeName}`;
  },

  async validateAndSave({ buffer, originalName, mimeType, purpose = 'image' }) {
    const policy =
      purpose === 'resume'
        ? ALLOWED_TYPES.document
        : purpose === 'certificate'
          ? ALLOWED_TYPES.certificate
          : ALLOWED_TYPES.image;

    if (!buffer || !buffer.length) {
      const err = new Error('Uploaded file is empty.');
      err.status = 400;
      throw err;
    }

    if (buffer.length > policy.maxBytes) {
      const mb = Math.round(policy.maxBytes / (1024 * 1024));
      const err = new Error(`File exceeds maximum allowed size (${mb} MB).`);
      err.status = 413;
      throw err;
    }

    const ext = path.extname(originalName || '').toLowerCase();
    if (!policy.exts.includes(ext)) {
      const err = new Error(`Unsupported file type. Allowed: ${policy.exts.join(', ')}`);
      err.status = 400;
      throw err;
    }

    if (mimeType && !policy.mimes.includes(mimeType.toLowerCase())) {
      const err = new Error(`Unsupported MIME type "${mimeType}".`);
      err.status = 400;
      throw err;
    }

    const magic = detectMagicType(buffer);
    if (!magic) {
      const err = new Error('File content does not match a valid image or PDF format.');
      err.status = 400;
      throw err;
    }

    const canonicalExt = CANONICAL_EXT[magic];
    if (!policy.exts.includes(canonicalExt)) {
      const err = new Error('Detected file format is not allowed for this upload slot.');
      err.status = 400;
      throw err;
    }

    const prefix = purpose === 'resume' ? 'resume' : purpose === 'certificate' ? 'cert' : 'img';
    const filename = `${prefix}-${crypto.randomUUID()}${canonicalExt}`;
    const canonicalMime = CANONICAL_MIME[magic];

    const url = await this.uploadBuffer({
      filename,
      buffer,
      mimeType: canonicalMime,
      upsert: false,
    });

    return {
      filename,
      originalName: path.basename(originalName || filename).slice(0, 180),
      mimeType: canonicalMime,
      sizeBytes: buffer.length,
      fileType: magic === 'pdf' ? 'pdf' : 'image',
      url,
    };
  },

  async removeFile(filename) {
    const safeName = path.basename(filename || '');
    if (!safeName || safeName !== filename) return false;

    if (env.storageDriver === 'supabase') {
      const supabase = getSupabaseClient();
      const { error } = await supabase.storage
        .from(env.supabaseStorageBucket)
        .remove([safeName]);
      if (error) {
        console.warn(`[storage] Failed to delete "${safeName}" from Supabase:`, error.message);
        return false;
      }
      return true;
    }

    const targetPath = path.resolve(env.uploadDir, safeName);
    if (!targetPath.startsWith(env.uploadDir + path.sep)) return false;
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
      return true;
    }
    return false;
  },

  resolveSafePath(filename) {
    const safeName = path.basename(filename || '');
    if (!safeName || safeName !== filename) return null;
    if (!/^[a-zA-Z0-9._-]+$/.test(safeName)) return null;
    const targetPath = path.resolve(env.uploadDir, safeName);
    if (!targetPath.startsWith(env.uploadDir + path.sep)) return null;
    return targetPath;
  },

  getPublicUrl(filename) {
    if (env.storageDriver === 'supabase') {
      return getSupabasePublicUrl(path.basename(filename));
    }
    return `/uploads/${path.basename(filename)}`;
  },
};

module.exports = { storageService, detectMagicType, CANONICAL_MIME };
