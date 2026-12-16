import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { initStore } from '../store.js';
import blogRoutes, {
  sanitizeBlogHtml,
  slugify,
  calculateReadTime,
  getBlogs,
  saveBlogs,
  isPostPubliclyVisible,
  getBlogCacheVersion
} from '../routes/blogRoutes.js';
import { generateAdminToken } from '../middleware/auth.js';

test('Blog System Unit & Integration Tests', async (t) => {
  await initStore();
  const initialBlogs = await getBlogs();

  const app = express();
  app.use(express.json());
  app.use('/api', blogRoutes);

  let server;
  let testPort;
  const adminToken = generateAdminToken('admin');
  const authHeaders = {
    'Authorization': `Bearer ${adminToken}`,
    'Content-Type': 'application/json'
  };

  await t.test('Server starts and mounts blogRoutes', async () => {
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        testPort = server.address().port;
        resolve();
      });
    });
    assert.ok(testPort > 0);
  });

  await t.test('Utility: sanitizeBlogHtml strips malicious scripts and event handlers', () => {
    const dirty = '<h2>Header</h2><script>alert(1)</script><img src="x" onerror="evil()" /><a href="javascript:void(0)" target="_blank">Click</a>';
    const clean = sanitizeBlogHtml(dirty);
    assert.equal(clean.includes('<script>'), false);
    assert.equal(clean.includes('onerror='), false);
    assert.equal(clean.includes('javascript:'), false);
    assert.ok(clean.includes('<h2>Header</h2>'));
    assert.ok(clean.includes('rel="noopener noreferrer"'));
  });

  await t.test('Utility: slugify generates clean kebab-case URL slug', () => {
    assert.equal(slugify('5 Ayurvedic Herbs & Spices!'), '5-ayurvedic-herbs-and-spices');
    assert.ok(slugify('').startsWith('post-'));
  });

  await t.test('Utility: calculateReadTime estimates based on 200 WPM', () => {
    const text = new Array(400).fill('word').join(' ');
    assert.equal(calculateReadTime(text), '2 min read');
  });

  await t.test('Public API: GET /api/blogs returns published posts', async () => {
    const res = await fetch(`http://127.0.0.1:${testPort}/api/blogs`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(Array.isArray(data.data));
    assert.ok(data.data.length > 0);
    assert.ok(Array.isArray(data.categories));
  });

  await t.test('Public API: GET /api/blogs/categories returns active categories', async () => {
    const res = await fetch(`http://127.0.0.1:${testPort}/api/blogs/categories`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.data.length >= 10);
    assert.ok(data.totalPosts > 0);
  });

  await t.test('Public API: GET /api/blogs/:slug returns single article', async () => {
    const published = initialBlogs.find(b => b.status === 'published');
    assert.ok(published, 'Should have at least one published blog');
    const res = await fetch(`http://127.0.0.1:${testPort}/api/blogs/${published.slug}`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.data.title, published.title);
    assert.ok(Array.isArray(data.relatedPosts));
  });

  let createdPostId;

  await t.test('Admin API: POST /api/admin/blogs creates blog with sanitization & auto SEO', async () => {
    const payload = {
      title: 'Unit Test Ashwagandha Rejuvenation Protocol',
      category: 'Vitality & Stamina',
      tag: 'Test Protocol',
      excerpt: 'Clinical protocol testing unit verification.',
      content: '<p>Testing Ashwagandha root extract.</p><script>alert("xss")</script>',
      status: 'draft'
    };

    const res = await fetch(`http://127.0.0.1:${testPort}/api/admin/blogs`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(payload)
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.data.id);
    assert.equal(data.data.content.includes('<script>'), false);
    assert.ok(data.data.seo.canonicalUrl);
    createdPostId = data.data.id;
  });

  await t.test('Admin API: POST /api/admin/blogs/:id/duplicate creates draft copy', async () => {
    const res = await fetch(`http://127.0.0.1:${testPort}/api/admin/blogs/${createdPostId}/duplicate`, {
      method: 'POST',
      headers: authHeaders
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.data.title.includes('(Copy)'));
    assert.equal(data.data.status, 'draft');

    // Clean duplicate immediately
    const cleanRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/blogs/${data.data.id}`, {
      method: 'DELETE',
      headers: authHeaders
    });
    assert.equal(cleanRes.status, 200);
    const cleanData = await cleanRes.json();
    assert.equal(cleanData.success, true);
  });

  await t.test('Admin API: POST /api/admin/blogs/:id/publish-toggle toggles status', async () => {
    const res = await fetch(`http://127.0.0.1:${testPort}/api/admin/blogs/${createdPostId}/publish-toggle`, {
      method: 'POST',
      headers: authHeaders
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.data.status, 'published');
  });

  await t.test('Admin API: Categories cascade safety check blocks deleting category in use', async () => {
    const catsRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/blogs/categories`, { headers: authHeaders });
    const catsData = await catsRes.json();
    const vitalityCat = catsData.data.find(c => c.name === 'Vitality & Stamina');

    const delRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/blogs/categories/${vitalityCat.id}`, {
      method: 'DELETE',
      headers: authHeaders
    });
    assert.equal(delRes.status, 400);
    const delData = await delRes.json();
    assert.equal(delData.success, false);
    assert.ok(delData.error.includes('Cannot delete category'));
  });

  await t.test('Admin API: DELETE /api/admin/blogs/:id permanently deletes blog post', async () => {
    assert.ok(createdPostId, 'createdPostId should be present');
    const res = await fetch(`http://127.0.0.1:${testPort}/api/admin/blogs/${createdPostId}`, {
      method: 'DELETE',
      headers: authHeaders
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.message.includes('deleted successfully'));

    // Verify it no longer exists
    const verifyRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/blogs/${createdPostId}`, {
      headers: authHeaders
    });
    assert.equal(verifyRes.status, 404);
  });

  await t.test('Admin API: DELETE /api/admin/blogs/:id returns 404 for non-existent ID', async () => {
    const res = await fetch(`http://127.0.0.1:${testPort}/api/admin/blogs/non_existent_id_999`, {
      method: 'DELETE',
      headers: authHeaders
    });
    assert.equal(res.status, 404);
    const data = await res.json();
    assert.equal(data.success, false);
    assert.equal(data.error, 'Blog post not found');
  });

  await t.test('Admin API: DELETE /api/admin/blogs/:id rejects unauthorized requests with 401', async () => {
    const res = await fetch(`http://127.0.0.1:${testPort}/api/admin/blogs/blog_1`, {
      method: 'DELETE'
    });
    assert.equal(res.status, 401);
  });

  await t.test('Unit: isPostPubliclyVisible enforces published, draft, scheduled, and archived rules', () => {
    const now = new Date('2026-12-16T10:00:00.000Z');
    assert.equal(isPostPubliclyVisible({ status: 'published', enabled: true }, now), true);
    assert.equal(isPostPubliclyVisible({ status: 'published', enabled: false }, now), false);
    assert.equal(isPostPubliclyVisible({ status: 'draft', enabled: true }, now), false);
    assert.equal(isPostPubliclyVisible({ status: 'archived', enabled: true }, now), false);
    assert.equal(isPostPubliclyVisible({ status: 'scheduled', scheduledAt: '2026-12-16T11:00:00.000Z', enabled: true }, now), false);
    assert.equal(isPostPubliclyVisible({ status: 'scheduled', scheduledAt: '2026-12-16T09:00:00.000Z', enabled: true }, now), true);
  });

  await t.test('Visibility & Cache Sync: archived, draft, scheduled, and restore workflows work end-to-end', async () => {
    const snapshot = JSON.parse(JSON.stringify(await getBlogs()));
    try {
      const initialCacheVer = getBlogCacheVersion();

      // 1. Archive ALL existing blog articles cleanly via archiveOnly endpoint (without deleting records)
      for (const blog of snapshot) {
        const archiveRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/blogs/${blog.id}?archiveOnly=true`, {
          method: 'DELETE',
          headers: authHeaders
        });
        assert.equal(archiveRes.status, 200);
      }

      // Cache version must have incremented on archive mutations
      assert.ok(getBlogCacheVersion() > initialCacheVer, 'Blog cache version must increment on archive');

      // 2. Public listing must return 0 articles, ['All'] categories, and strict no-store headers
      const emptyListRes = await fetch(`http://127.0.0.1:${testPort}/api/blogs`);
      assert.equal(emptyListRes.status, 200);
      assert.ok((emptyListRes.headers.get('cache-control') || '').includes('no-store'));
      const emptyListJson = await emptyListRes.json();
      assert.equal(emptyListJson.total, 0);
      assert.deepEqual(emptyListJson.data, []);
      assert.deepEqual(emptyListJson.categories, ['All']);

      // Search & category queries must also return 0
      const catFilterRes = await fetch(`http://127.0.0.1:${testPort}/api/blogs?category=${encodeURIComponent(snapshot[0].category)}`);
      const catFilterJson = await catFilterRes.json();
      assert.equal(catFilterJson.total, 0);
      assert.equal(catFilterJson.data.length, 0);

      const searchRes = await fetch(`http://127.0.0.1:${testPort}/api/blogs?search=${encodeURIComponent(snapshot[0].title.split(' ')[0])}`);
      const searchJson = await searchRes.json();
      assert.equal(searchJson.total, 0);

      // Categories endpoint shows totalPosts === 0
      const catsRes = await fetch(`http://127.0.0.1:${testPort}/api/blogs/categories`);
      const catsJson = await catsRes.json();
      assert.equal(catsJson.totalPosts, 0);
      assert.ok(catsJson.data.every(c => c.postCount === 0));

      // Every archived direct URL returns 404 publicly and rejects forged arbitrary Bearer tokens
      for (const blog of snapshot) {
        const directRes = await fetch(`http://127.0.0.1:${testPort}/api/blogs/${encodeURIComponent(blog.slug)}`);
        assert.equal(directRes.status, 404, `Archived slug ${blog.slug} must return 404`);

        const forgedRes = await fetch(`http://127.0.0.1:${testPort}/api/blogs/${encodeURIComponent(blog.slug)}`, {
          headers: { Authorization: 'Bearer fake-arbitrary-token-123456' }
        });
        assert.equal(forgedRes.status, 404, 'Forged Bearer header must not expose archived post');
      }

      // Admin endpoint still retains all archived articles intact with original metadata
      const adminListRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/blogs`, { headers: authHeaders });
      const adminListJson = await adminListRes.json();
      assert.equal(adminListJson.stats.total, snapshot.length);
      assert.equal(adminListJson.stats.archived, snapshot.length);
      assert.equal(adminListJson.stats.published, 0);

      // 3. Restore 1 archived article -> moves to draft first (still hidden publicly!)
      const targetBlog = snapshot[0];
      const restoreRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/blogs/${targetBlog.id}/archive-toggle`, {
        method: 'POST',
        headers: authHeaders
      });
      assert.equal(restoreRes.status, 200);
      const restoreJson = await restoreRes.json();
      assert.equal(restoreJson.data.status, 'draft');

      const draftDirectRes = await fetch(`http://127.0.0.1:${testPort}/api/blogs/${encodeURIComponent(targetBlog.slug)}`);
      assert.equal(draftDirectRes.status, 404, 'Restored-to-draft article must remain hidden publicly');

      // 4. Publish the restored article -> visible in list, category, search, and direct URL (others stay hidden)
      const cacheBeforePublish = getBlogCacheVersion();
      const pubRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/blogs/${targetBlog.id}/publish-toggle`, {
        method: 'POST',
        headers: authHeaders
      });
      assert.equal(pubRes.status, 200);
      const pubJson = await pubRes.json();
      assert.equal(pubJson.data.status, 'published');
      assert.equal(pubJson.data.title, targetBlog.title);
      assert.equal(pubJson.data.image, targetBlog.image);
      assert.equal(pubJson.data.date, targetBlog.date);
      assert.ok(getBlogCacheVersion() > cacheBeforePublish, 'Publishing must invalidate cache');

      const onePublishedRes = await fetch(`http://127.0.0.1:${testPort}/api/blogs`);
      const onePublishedJson = await onePublishedRes.json();
      assert.equal(onePublishedJson.total, 1);
      assert.equal(onePublishedJson.data.length, 1);
      assert.equal(onePublishedJson.data[0].slug, targetBlog.slug);
      assert.deepEqual(onePublishedJson.categories, ['All', targetBlog.category]);

      const directPubRes = await fetch(`http://127.0.0.1:${testPort}/api/blogs/${encodeURIComponent(targetBlog.slug)}`);
      assert.equal(directPubRes.status, 200);
      const directPubJson = await directPubRes.json();
      assert.equal(directPubJson.data.slug, targetBlog.slug);
      assert.equal(directPubJson.relatedPosts.length, 0, 'Archived posts must not leak into relatedPosts');
      assert.equal(directPubJson.prevPost, null, 'Archived posts must not leak into prevPost');
      assert.equal(directPubJson.nextPost, null, 'Archived posts must not leak into nextPost');

      // 5. Scheduled future post remains hidden until scheduledAt <= now
      const futureIso = new Date(Date.now() + 3600 * 1000).toISOString();
      const schedCreateRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/blogs`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          title: 'Future Scheduled Wellness Note',
          category: targetBlog.category,
          excerpt: 'Scheduled for future release.',
          content: '<p>Scheduled body content.</p>',
          status: 'scheduled',
          scheduledAt: futureIso
        })
      });
      assert.equal(schedCreateRes.status, 200);
      const schedCreated = (await schedCreateRes.json()).data;
      assert.equal(schedCreated.status, 'scheduled');

      const futureDirectRes = await fetch(`http://127.0.0.1:${testPort}/api/blogs/${encodeURIComponent(schedCreated.slug)}`);
      assert.equal(futureDirectRes.status, 404, 'Future scheduled article must return 404 publicly');

      // Update schedule to past -> automatically becomes published & visible
      const pastIso = new Date(Date.now() - 60 * 1000).toISOString();
      const pastSchedRes = await fetch(`http://127.0.0.1:${testPort}/api/admin/blogs/${schedCreated.id}`, {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify({
          status: 'scheduled',
          scheduledAt: pastIso
        })
      });
      assert.equal(pastSchedRes.status, 200);
      const pastSchedJson = await pastSchedRes.json();
      assert.equal(pastSchedJson.data.status, 'published');

      const promotedDirectRes = await fetch(`http://127.0.0.1:${testPort}/api/blogs/${encodeURIComponent(schedCreated.slug)}`);
      assert.equal(promotedDirectRes.status, 200);

      // Clean temporary scheduled article
      await fetch(`http://127.0.0.1:${testPort}/api/admin/blogs/${schedCreated.id}`, {
        method: 'DELETE',
        headers: authHeaders
      });
    } finally {
      saveBlogs(snapshot);
    }
  });

  await t.test('Teardown test server', async () => {
    if (server) {
      server.close();
    }
  });
});
