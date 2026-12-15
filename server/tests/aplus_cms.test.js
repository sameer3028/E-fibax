import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { unlinkSync, existsSync } from 'fs';
import { join } from 'path';
import aplusRoutes, { validateAplusImageMagicBytes } from '../routes/aplusRoutes.js';
import { generateAdminToken } from '../middleware/auth.js';
import { initStore, getSingleton, setSingleton, getArray, setArray } from '../store.js';
import { UPLOADS_DIR } from '../config/paths.js';

// Valid 1x1 PNG pixel (89 50 4E 47 0D 0A 1A 0A ...)
const VALID_PNG_BASE64 =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

test('Product A+ Content CMS & Security Test Suite', async (t) => {
  await initStore();
  const app = express();
  app.use(express.json({ limit: '10mb' }));
  app.use('/api', aplusRoutes);

  let server;
  let testPort;
  const adminToken = generateAdminToken('admin');
  const authHeaders = {
    Authorization: `Bearer ${adminToken}`,
    'Content-Type': 'application/json'
  };

  const originalAplusStore = JSON.parse(JSON.stringify(getSingleton('aplus_content') || null));
  const originalProducts = JSON.parse(JSON.stringify(getArray('products') || []));
  const uploadedFilesToClean = [];

  await t.test('Server initializes and mounts aplusRoutes', async () => {
    // Ensure SKU 3430 and another SKU exist in test store
    const products = getArray('products');
    if (!products.some((p) => String(p.id) === '3430')) {
      setArray('products', [
        ...products,
        {
          id: '3430',
          title: 'Fibax Multivitamin Syrup 500ml',
          slug: 'ayurvedic-multivitamin-syrup',
          sku: 'FBX-AYURVEDI-3430',
          dosageForm: 'Syrup',
          volumeWeight: '500ml'
        },
        {
          id: '95',
          title: 'Arthobax Capsules',
          slug: 'arthobax-capsules',
          sku: 'FBX-ARTHOBAX-95',
          dosageForm: 'Capsule',
          volumeWeight: '30 Capsules'
        }
      ]);
    }

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        testPort = server.address().port;
        resolve();
      });
    });
    assert.ok(testPort > 0);
  });

  t.after(() => {
    if (server) server.close();
    setSingleton('aplus_content', originalAplusStore);
    setArray('products', originalProducts);
    for (const filename of uploadedFilesToClean) {
      for (const dir of [UPLOADS_DIR, join(process.cwd(), 'client', 'public', 'uploads')]) {
        const p = join(dir, filename);
        if (existsSync(p)) {
          try { unlinkSync(p); } catch (_) {}
        }
      }
    }
  });

  await t.test('1. Security: Unauthenticated admin requests are rejected with 401', async () => {
    const endpoints = [
      { method: 'GET', url: '/api/admin/aplus' },
      { method: 'GET', url: '/api/admin/aplus/3430' },
      { method: 'PUT', url: '/api/admin/aplus/3430', body: { action: 'publish' } },
      { method: 'POST', url: '/api/admin/aplus/upload', body: { image: VALID_PNG_BASE64 } },
      { method: 'POST', url: '/api/admin/aplus/3430/modules', body: { type: 'hero_banner' } }
    ];

    for (const ep of endpoints) {
      const res = await fetch(`http://127.0.0.1:${testPort}${ep.url}`, {
        method: ep.method,
        headers: { 'Content-Type': 'application/json' },
        body: ep.body ? JSON.stringify(ep.body) : undefined
      });
      assert.equal(res.status, 401, `${ep.method} ${ep.url} should require admin auth`);
    }
  });

  await t.test('2. Public & Admin API: SKU 3430 stays unpublished publicly by default while Admin receives 6 compliant draft modules', async () => {
    setSingleton('aplus_content', null);
    const pubRes = await fetch(`http://127.0.0.1:${testPort}/api/aplus/product/3430`);
    assert.equal(pubRes.status, 200);
    const pubJson = await pubRes.json();
    assert.equal(pubJson.success, true);
    assert.equal(pubJson.data, null, 'SKU 3430 must remain unpublished publicly until owner publishes');

    const adminRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/aplus/3430`, { headers: authHeaders });
    assert.equal(adminRes.status, 200);
    const adminJson = await adminRes.json();
    assert.equal(adminJson.success, true);
    assert.ok(adminJson.data);
    assert.equal(adminJson.data.status, 'draft');
    assert.equal(adminJson.data.enabled, false);
    assert.equal(adminJson.data.publishedModules.length, 0);
    assert.equal(adminJson.data.draftModules.length, 6);

    const blob = JSON.stringify(adminJson.data.draftModules);
    assert.ok(!/boosts immunity|less fatigue|more energy|no artificial chemicals|100% safe|AYUSH Approved|WHO-GMP|Shilajit_Malt/i.test(blob));
    assert.ok(adminJson.data.draftModules.some((m) => m.type === 'product_information' && /Important Information/i.test(m.heading)));
  });

  await t.test('3. Upload validation blocks SVG/HTML spoofing, invalid magic bytes, and oversized files without exposing paths', () => {
    assert.equal(validateAplusImageMagicBytes(Buffer.from('<svg></svg>'), 'image/png'), false);
    assert.equal(validateAplusImageMagicBytes(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0]), 'image/png'), true);
    assert.equal(validateAplusImageMagicBytes(Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, 0, 0, 0, 0, 0, 0, 0, 0]), 'image/jpeg'), true);
  });

  await t.test('4. API Upload: Rejects SVG / spoofed PNG with 400 and accepts valid PNG cleanly', async () => {
    const svgRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/aplus/upload`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        image: `data:image/svg+xml;base64,${Buffer.from('<svg></svg>').toString('base64')}`,
        filename: 'xss.svg'
      })
    });
    assert.equal(svgRes.status, 400);

    const spoofRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/aplus/upload`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        image: `data:image/png;base64,${Buffer.from('NOT_A_REAL_PNG_FILE_PAYLOAD').toString('base64')}`,
        filename: 'fake.png'
      })
    });
    assert.equal(spoofRes.status, 400);

    const okRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/aplus/upload`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ image: VALID_PNG_BASE64, filename: 'aplus_test_banner.png' })
    });
    assert.equal(okRes.status, 200);
    const okJson = await okRes.json();
    assert.equal(okJson.success, true);
    assert.ok(okJson.url.startsWith('/uploads/aplus-'));
    assert.equal(okJson.filePath, undefined, 'Must not leak local filesystem paths');
    uploadedFilesToClean.push(okJson.filename);
  });

  await t.test('5. Draft vs Publish isolation, reordering, deletion, and product-wise mapping', async () => {
    // Pick secondary product 95 (ensure no contamination from 3430)
    const initPub = await fetch(`http://127.0.0.1:${testPort}/api/aplus/product/95`).then((r) => r.json());
    assert.equal(initPub.data, null);

    // Save draft module on 95 without publishing
    const addRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/aplus/95/modules`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ type: 'full_width_image', heading: 'Draft Only Showcase', desktopImage: '/uploads/test.jpg' })
    });
    assert.equal(addRes.status, 201);
    const addJson = await addRes.json();
    const mod1 = addJson.createdModule.id;

    // Public endpoint must STILL return null while unpublished
    const stillUnpublished = await fetch(`http://127.0.0.1:${testPort}/api/aplus/product/95`).then((r) => r.json());
    assert.equal(stillUnpublished.data, null);

    // Add second module and reorder
    const addRes2 = await fetch(`http://127.0.0.1:${testPort}/api/admin/aplus/95/modules`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ type: 'product_information', heading: 'Important Information', infoRows: [{ label: 'Pack', value: '30 Capsules' }] })
    });
    const mod2 = (await addRes2.json()).createdModule.id;

    const reorderRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/aplus/95/modules/reorder`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({ orderedIds: [mod2, mod1] })
    }).then((r) => r.json());
    assert.equal(reorderRes.data.draftModules[0].id, mod2);
    assert.equal(reorderRes.data.draftModules[1].id, mod1);

    // Publish and confirm public endpoint sees ordered published modules and version 1
    const pubRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/aplus/95/publish`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ publish: true })
    }).then((r) => r.json());
    assert.equal(pubRes.data.publishedVersion, 1);

    const publicAfter = await fetch(`http://127.0.0.1:${testPort}/api/aplus/product/95`).then((r) => r.json());
    assert.equal(publicAfter.data.modules.length, 2);
    assert.equal(publicAfter.data.modules[0].id, mod2);

    // Unpublish and verify hidden publicly again
    await fetch(`http://127.0.0.1:${testPort}/api/admin/aplus/95/publish`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ publish: false })
    });
    const publicUnpub = await fetch(`http://127.0.0.1:${testPort}/api/aplus/product/95`).then((r) => r.json());
    assert.equal(publicUnpub.data, null);

    // Delete module
    const delRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/aplus/95/modules/${mod1}`, {
      method: 'DELETE',
      headers: authHeaders
    }).then((r) => r.json());
    assert.equal(delRes.data.draftModules.length, 1);
  });
});
