import { Router } from 'express';
import { writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { requireAdminAuth } from '../middleware/auth.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';
import { getArray, getSingleton, setSingleton } from '../store.js';
import { UPLOADS_DIR } from '../config/paths.js';
import {
  ALLOWED_APLUS_MODULE_TYPES,
  MULTIVITAMIN_PRODUCT_ID,
  buildDefaultMultivitaminAplusEntry
} from '../config/defaultAplusContent.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = Router();
const uploadsDir = UPLOADS_DIR;

const MAX_APLUS_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

// Magic bytes verification strictly for image uploads (blocks SVG/HTML/script/fake-header uploads)
export function validateAplusImageMagicBytes(buffer, mime) {
  if (!buffer || buffer.length < 12) return false;
  if (mime === 'image/jpeg' || mime === 'image/jpg') {
    return buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF;
  }
  if (mime === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4E &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0D &&
      buffer[5] === 0x0A &&
      buffer[6] === 0x1A &&
      buffer[7] === 0x0A
    );
  }
  if (mime === 'image/webp') {
    return (
      buffer.slice(0, 4).toString('ascii') === 'RIFF' &&
      buffer.slice(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

// Sanitize text field cleanly without HTML/script injection
function cleanText(val, maxLen = 4000) {
  if (val === undefined || val === null) return '';
  return String(val)
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .trim()
    .slice(0, maxLen);
}

// Restrict stored image references to safe relative upload/asset URLs or https URLs
function cleanImageUrl(val) {
  const s = cleanText(val, 1000);
  if (!s) return '';
  if (s.startsWith('/') || s.startsWith('https://') || s.startsWith('http://')) {
    return s;
  }
  return '';
}

export function sanitizeAplusModule(mod = {}, index = 0) {
  const type = ALLOWED_APLUS_MODULE_TYPES.includes(mod.type) ? mod.type : 'image_with_text';
  const id = cleanText(mod.id, 80) || `mod_${Date.now()}_${index + 1}`;
  const status = mod.status === 'draft' ? 'draft' : 'published';
  const order = Number.isFinite(Number(mod.order)) ? Number(mod.order) : index + 1;

  const cards = Array.isArray(mod.cards)
    ? mod.cards
        .filter((c) => c && typeof c === 'object')
        .slice(0, 24)
        .map((c) => ({
          title: cleanText(c.title, 200),
          subtitle: cleanText(c.subtitle, 200),
          description: cleanText(c.description, 1500),
          image: cleanImageUrl(c.image),
          altText: cleanText(c.altText, 300),
          icon: ['leaf', 'package', 'shield', 'sparkles', 'check', 'droplet', 'scale', 'info'].includes(c.icon)
            ? c.icon
            : 'leaf'
        }))
    : [];

  const infoRows = Array.isArray(mod.infoRows)
    ? mod.infoRows
        .filter((r) => r && typeof r === 'object' && (r.label || r.value))
        .slice(0, 30)
        .map((r) => ({
          label: cleanText(r.label, 200),
          value: cleanText(r.value, 2500)
        }))
    : [];

  const highlights = Array.isArray(mod.highlights)
    ? mod.highlights
        .map((h) => cleanText(h, 250))
        .filter(Boolean)
        .slice(0, 12)
    : [];

  return {
    id,
    type,
    order,
    enabled: mod.enabled !== false,
    status,
    badge: cleanText(mod.badge, 120),
    heading: cleanText(mod.heading, 300),
    subheading: cleanText(mod.subheading, 400),
    description: cleanText(mod.description, 3000),
    desktopImage: cleanImageUrl(mod.desktopImage),
    mobileImage: cleanImageUrl(mod.mobileImage),
    altText: cleanText(mod.altText, 300),
    imagePosition: mod.imagePosition === 'left' ? 'left' : 'right',
    highlights,
    cards,
    infoRows
  };
}

export function normalizeModulesList(modules = []) {
  if (!Array.isArray(modules)) return [];
  return [...modules]
    .map((m, idx) => sanitizeAplusModule(m, idx))
    .sort((a, b) => a.order - b.order)
    .map((m, idx) => ({ ...m, order: idx + 1 }));
}

function getAplusStore() {
  const existing = getSingleton('aplus_content');
  if (existing && typeof existing === 'object' && existing.products && typeof existing.products === 'object') {
    return existing;
  }
  return { products: {} };
}

function resolveProductIdentifier(idOrSlug) {
  const raw = String(idOrSlug || '').trim();
  const products = getArray('products');
  const found = products.find((p) => String(p.id) === raw || String(p.slug) === raw);
  return {
    productId: found ? String(found.id) : raw,
    product: found || null
  };
}

function getEffectiveEntry(store, productId) {
  const key = String(productId);
  if (store.products && store.products[key]) {
    return store.products[key];
  }
  if (key === MULTIVITAMIN_PRODUCT_ID) {
    return buildDefaultMultivitaminAplusEntry();
  }
  return null;
}

function buildEmptyEntry(productId) {
  return {
    productId: String(productId),
    enabled: false,
    status: 'draft',
    publishedVersion: 0,
    draftModules: [],
    publishedModules: [],
    publishedAt: null,
    updatedAt: null
  };
}

function cloneEntryForWrite(store, productId) {
  const existing = getEffectiveEntry(store, productId);
  if (existing) {
    return structuredClone(existing);
  }
  return buildEmptyEntry(productId);
}

// ============================================================
// 1. PUBLIC STOREFRONT ENDPOINT (Published & Enabled Modules Only)
// ============================================================

// GET /api/aplus/product/:productId
router.get('/aplus/product/:productId', (req, res) => {
  try {
    res.set({
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      Pragma: 'no-cache',
      Expires: '0'
    });

    const { productId } = resolveProductIdentifier(req.params.productId);
    const store = getAplusStore();
    const entry = getEffectiveEntry(store, productId);

    if (!entry || entry.enabled !== true || entry.status !== 'published') {
      return res.json({ success: true, data: null });
    }

    const visibleModules = normalizeModulesList(entry.publishedModules || []).filter(
      (m) => m.enabled !== false && m.status !== 'draft'
    );

    if (visibleModules.length === 0) {
      return res.json({ success: true, data: null });
    }

    return res.json({
      success: true,
      data: {
        productId: String(productId),
        enabled: true,
        status: 'published',
        publishedVersion: Number(entry.publishedVersion) || 1,
        publishedAt: entry.publishedAt || null,
        updatedAt: entry.updatedAt || null,
        modules: visibleModules
      }
    });
  } catch (err) {
    console.error('Error loading public A+ content:', err);
    return res.status(500).json({ success: false, error: 'Failed to load A+ content' });
  }
});

// ============================================================
// 2. ADMIN ENDPOINTS (requireAdminAuth)
// ============================================================

// GET /api/admin/aplus - Overview across all products in catalog
router.get('/admin/aplus', requireAdminAuth, (req, res) => {
  try {
    res.set({ 'Cache-Control': 'no-store, no-cache, must-revalidate' });
    const products = getArray('products');
    const store = getAplusStore();

    const items = products.map((p) => {
      const entry = getEffectiveEntry(store, p.id);
      const draftCount = Array.isArray(entry?.draftModules) ? entry.draftModules.length : 0;
      const publishedCount = Array.isArray(entry?.publishedModules) ? entry.publishedModules.length : 0;
      const hasUnpublishedChanges = entry
        ? JSON.stringify(normalizeModulesList(entry.draftModules || [])) !==
          JSON.stringify(normalizeModulesList(entry.publishedModules || []))
        : false;

      return {
        productId: String(p.id),
        title: p.title,
        sku: p.sku || '',
        slug: p.slug || '',
        categoryId: p.categoryId || '',
        featuredImage: p.featuredImage || '',
        enabled: Boolean(entry?.enabled),
        status: entry?.status || 'draft',
        publishedVersion: Number(entry?.publishedVersion) || 0,
        draftModuleCount: draftCount,
        publishedModuleCount: publishedCount,
        hasUnpublishedChanges,
        publishedAt: entry?.publishedAt || null,
        updatedAt: entry?.updatedAt || null
      };
    });

    return res.json({ success: true, data: items });
  } catch (err) {
    console.error('Error listing admin A+ content:', err);
    return res.status(500).json({ success: false, error: 'Failed to fetch A+ overview' });
  }
});

// POST /api/admin/aplus/upload - Authenticated & hardened image upload for A+ assets
router.post('/admin/aplus/upload', requireAdminAuth, uploadLimiter, (req, res) => {
  try {
    const { image, file, filename } = req.body || {};
    const mediaData = image || file;
    if (!mediaData || typeof mediaData !== 'string') {
      return res.status(400).json({ success: false, error: 'No image data provided' });
    }

    const matches = mediaData.match(/^data:([A-Za-z0-9+.-]+\/[A-Za-z0-9+.-]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({
        success: false,
        error: 'Invalid image payload. Supported image formats: JPG, PNG, WebP.'
      });
    }

    const mime = matches[1].toLowerCase();
    if (!ALLOWED_IMAGE_MIMES.includes(mime)) {
      return res.status(400).json({
        success: false,
        error: 'Unsupported image format. Permitted: JPG, PNG, WebP only.'
      });
    }

    const buffer = Buffer.from(matches[2], 'base64');
    if (buffer.length === 0) {
      return res.status(400).json({ success: false, error: 'Uploaded file is empty.' });
    }
    if (buffer.length > MAX_APLUS_IMAGE_BYTES) {
      return res.status(400).json({
        success: false,
        error: 'Image size must be 5 MB or smaller.'
      });
    }

    if (!validateAplusImageMagicBytes(buffer, mime)) {
      return res.status(400).json({
        success: false,
        error: 'File content does not match the declared image header.'
      });
    }

    const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg';
    const cleanBase = filename
      ? String(filename).replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40)
      : 'aplus_asset';
    const safeName = `aplus-${cleanBase}-${Date.now()}.${ext}`;

    writeFileSync(join(uploadsDir, safeName), buffer);
    const clientPublicUploadsDir = join(__dirname, '..', '..', 'client', 'public', 'uploads');
    if (existsSync(clientPublicUploadsDir)) {
      try {
        writeFileSync(join(clientPublicUploadsDir, safeName), buffer);
      } catch (_) {}
    }

    return res.json({
      success: true,
      url: `/uploads/${safeName}`,
      filename: safeName
    });
  } catch (err) {
    console.error('Error handling A+ image upload:', err);
    return res.status(500).json({ success: false, error: 'Internal server upload error' });
  }
});

// GET /api/admin/aplus/:productId - Retrieve complete draft & published state
router.get('/admin/aplus/:productId', requireAdminAuth, (req, res) => {
  try {
    res.set({ 'Cache-Control': 'no-store, no-cache, must-revalidate' });
    const { productId, product } = resolveProductIdentifier(req.params.productId);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const store = getAplusStore();
    const entry = getEffectiveEntry(store, productId) || buildEmptyEntry(productId);
    const draftModules = normalizeModulesList(entry.draftModules || []);
    const publishedModules = normalizeModulesList(entry.publishedModules || []);

    return res.json({
      success: true,
      data: {
        ...entry,
        productId: String(productId),
        draftModules,
        publishedModules,
        hasUnpublishedChanges: JSON.stringify(draftModules) !== JSON.stringify(publishedModules),
        product: {
          id: String(product.id),
          title: product.title,
          sku: product.sku || '',
          slug: product.slug || '',
          volumeWeight: product.volumeWeight || '',
          dosageForm: product.dosageForm || '',
          featuredImage: product.featuredImage || '',
          ingredients: product.ingredients || '',
          dosage: product.dosage || ''
        }
      }
    });
  } catch (err) {
    console.error('Error fetching admin product A+ content:', err);
    return res.status(500).json({ success: false, error: 'Failed to load A+ config' });
  }
});

// PUT /api/admin/aplus/:productId - Save draft, update enabled flag, publish, or unpublish
router.put('/admin/aplus/:productId', requireAdminAuth, (req, res) => {
  try {
    const { productId, product } = resolveProductIdentifier(req.params.productId);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const body = req.body || {};
    const action = body.action || 'save_draft';
    if (!['save_draft', 'publish', 'unpublish'].includes(action)) {
      return res.status(400).json({ success: false, error: 'Invalid A+ action specified.' });
    }

    const store = getAplusStore();
    const nextStore = {
      ...store,
      products: { ...(store.products || {}) }
    };
    const entry = cloneEntryForWrite(store, productId);
    const now = new Date().toISOString();

    if (body.enabled !== undefined) {
      entry.enabled = Boolean(body.enabled);
    }
    if (Array.isArray(body.draftModules)) {
      entry.draftModules = normalizeModulesList(body.draftModules);
    }
    entry.updatedAt = now;

    if (action === 'publish') {
      entry.publishedModules = normalizeModulesList(entry.draftModules);
      entry.status = 'published';
      if (body.enabled === undefined) {
        entry.enabled = true;
      }
      entry.publishedVersion = (Number(entry.publishedVersion) || 0) + 1;
      entry.publishedAt = now;
    } else if (action === 'unpublish') {
      entry.status = 'draft';
    }

    nextStore.products[String(productId)] = entry;
    setSingleton('aplus_content', nextStore);

    return res.json({
      success: true,
      data: {
        ...entry,
        hasUnpublishedChanges:
          JSON.stringify(normalizeModulesList(entry.draftModules)) !==
          JSON.stringify(normalizeModulesList(entry.publishedModules))
      }
    });
  } catch (err) {
    console.error('Error saving A+ config:', err);
    return res.status(500).json({ success: false, error: 'Failed to save A+ config' });
  }
});

// POST /api/admin/aplus/:productId/modules - Add a module to draft
router.post('/admin/aplus/:productId/modules', requireAdminAuth, (req, res) => {
  try {
    const { productId, product } = resolveProductIdentifier(req.params.productId);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const modInput = req.body || {};
    if (modInput.type && !ALLOWED_APLUS_MODULE_TYPES.includes(modInput.type)) {
      return res.status(400).json({ success: false, error: 'Unsupported module type.' });
    }

    const store = getAplusStore();
    const nextStore = { ...store, products: { ...(store.products || {}) } };
    const entry = cloneEntryForWrite(store, productId);
    const nextMod = sanitizeAplusModule(
      { ...modInput, id: modInput.id || `mod_${Date.now()}`, order: (entry.draftModules?.length || 0) + 1 },
      entry.draftModules?.length || 0
    );

    entry.draftModules = normalizeModulesList([...(entry.draftModules || []), nextMod]);
    entry.updatedAt = new Date().toISOString();

    nextStore.products[String(productId)] = entry;
    setSingleton('aplus_content', nextStore);

    return res.status(201).json({ success: true, data: entry, createdModule: nextMod });
  } catch (err) {
    console.error('Error adding A+ module:', err);
    return res.status(500).json({ success: false, error: 'Failed to add module' });
  }
});

// PUT /api/admin/aplus/:productId/modules/reorder - Reorder draft modules
router.put('/admin/aplus/:productId/modules/reorder', requireAdminAuth, (req, res) => {
  try {
    const { productId, product } = resolveProductIdentifier(req.params.productId);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const { orderedIds } = req.body || {};
    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ success: false, error: 'orderedIds array is required.' });
    }

    const store = getAplusStore();
    const nextStore = { ...store, products: { ...(store.products || {}) } };
    const entry = cloneEntryForWrite(store, productId);
    const mapById = new Map((entry.draftModules || []).map((m) => [m.id, m]));

    const reordered = [];
    for (const id of orderedIds) {
      if (mapById.has(id)) {
        reordered.push(mapById.get(id));
        mapById.delete(id);
      }
    }
    for (const remaining of mapById.values()) {
      reordered.push(remaining);
    }

    entry.draftModules = reordered.map((m, idx) => sanitizeAplusModule({ ...m, order: idx + 1 }, idx));
    entry.updatedAt = new Date().toISOString();

    nextStore.products[String(productId)] = entry;
    setSingleton('aplus_content', nextStore);

    return res.json({ success: true, data: entry });
  } catch (err) {
    console.error('Error reordering A+ modules:', err);
    return res.status(500).json({ success: false, error: 'Failed to reorder modules' });
  }
});

// PUT /api/admin/aplus/:productId/modules/:moduleId - Edit single draft module
router.put('/admin/aplus/:productId/modules/:moduleId', requireAdminAuth, (req, res) => {
  try {
    const { productId, product } = resolveProductIdentifier(req.params.productId);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const store = getAplusStore();
    const nextStore = { ...store, products: { ...(store.products || {}) } };
    const entry = cloneEntryForWrite(store, productId);
    const idx = (entry.draftModules || []).findIndex((m) => m.id === req.params.moduleId);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: 'Module not found' });
    }

    const merged = sanitizeAplusModule(
      { ...entry.draftModules[idx], ...(req.body || {}), id: entry.draftModules[idx].id },
      idx
    );
    entry.draftModules[idx] = merged;
    entry.draftModules = normalizeModulesList(entry.draftModules);
    entry.updatedAt = new Date().toISOString();

    nextStore.products[String(productId)] = entry;
    setSingleton('aplus_content', nextStore);

    return res.json({ success: true, data: entry, updatedModule: merged });
  } catch (err) {
    console.error('Error updating A+ module:', err);
    return res.status(500).json({ success: false, error: 'Failed to update module' });
  }
});

// DELETE /api/admin/aplus/:productId/modules/:moduleId - Remove single draft module
router.delete('/admin/aplus/:productId/modules/:moduleId', requireAdminAuth, (req, res) => {
  try {
    const { productId, product } = resolveProductIdentifier(req.params.productId);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const store = getAplusStore();
    const nextStore = { ...store, products: { ...(store.products || {}) } };
    const entry = cloneEntryForWrite(store, productId);
    const filtered = (entry.draftModules || []).filter((m) => m.id !== req.params.moduleId);

    if (filtered.length === (entry.draftModules || []).length) {
      return res.status(404).json({ success: false, error: 'Module not found' });
    }

    entry.draftModules = filtered.map((m, idx) => ({ ...m, order: idx + 1 }));
    entry.updatedAt = new Date().toISOString();

    nextStore.products[String(productId)] = entry;
    setSingleton('aplus_content', nextStore);

    return res.json({ success: true, data: entry });
  } catch (err) {
    console.error('Error deleting A+ module:', err);
    return res.status(500).json({ success: false, error: 'Failed to delete module' });
  }
});

// POST /api/admin/aplus/:productId/publish - Publish or Unpublish explicitly
router.post('/admin/aplus/:productId/publish', requireAdminAuth, (req, res) => {
  try {
    const { productId, product } = resolveProductIdentifier(req.params.productId);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const { publish = true } = req.body || {};
    const store = getAplusStore();
    const nextStore = { ...store, products: { ...(store.products || {}) } };
    const entry = cloneEntryForWrite(store, productId);
    const now = new Date().toISOString();

    if (publish) {
      entry.publishedModules = normalizeModulesList(entry.draftModules);
      entry.status = 'published';
      entry.enabled = true;
      entry.publishedVersion = (Number(entry.publishedVersion) || 0) + 1;
      entry.publishedAt = now;
    } else {
      entry.status = 'draft';
    }
    entry.updatedAt = now;

    nextStore.products[String(productId)] = entry;
    setSingleton('aplus_content', nextStore);

    return res.json({ success: true, data: entry });
  } catch (err) {
    console.error('Error toggling publish status:', err);
    return res.status(500).json({ success: false, error: 'Failed to update publish status' });
  }
});

export default router;
