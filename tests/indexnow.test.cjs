const { test } = require('node:test');
const assert = require('node:assert/strict');
const base = 'https://www.hamzashakeel.ca';
const entry = url => '<url><loc>' + url + '</loc><lastmod>2026-01-01</lastmod></url>';
const sitemap = url => '<urlset>' + entry(base) + entry(base + '/blog') + entry(url) + '</urlset>';
test('only clean canonical production URLs are eligible', async () => {
  const { snapshot } = await import('../scripts/indexnow.mjs');
  for (const url of ['http://localhost/blog/x', 'https://preview.vercel.app/blog/x', base + '/api/contact', base + '/private', base + '/blog/x?preview=1', base + '/blog/../privacy', base + '/blog', base + '/blog/x#test']) {
    assert.throws(() => snapshot(sitemap(url)));
  }
  assert.equal(snapshot(sitemap(base + '/blog/valid'))['/blog/valid'], '2026-01-01');
});
test('detects updates, additions and removals once and excludes private routes', async () => {
  const { changes } = await import('../scripts/indexnow.mjs');
  const before = { '/': 'a', '/blog/removed': 'b', '/api/test': 'a', '/blog': 'a' };
  const after = { '/': 'b', '/blog': 'a', '/blog/new': 'a' };
  assert.deepEqual(changes(before, after), ['/', '/blog/removed', '/blog/new']);
  assert.deepEqual(changes(after, after), []);
});
