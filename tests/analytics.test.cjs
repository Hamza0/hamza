const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
function setup() {
  const events = [];
  const window = { location: { origin: 'https://www.hamzashakeel.ca', pathname: '/blog', search: '?email=private@example.com' }, portfolioAnalytics: { enabled: true, ready: true, paths: ['/', '/blog'] }, gtag: (...args) => events.push(args) };
  const sandbox = { exports: {}, URL, window };
  const source = fs.readFileSync(require.resolve('../src/lib/analytics.ts'), 'utf8');
  vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, sandbox);
  return { api: sandbox.exports, window, events };
}
test('only allowlisted event names, parameters and page paths reach GA', () => {
  const s = setup();
  s.api.trackEvent('generate_lead', { category: 'project', location: 'section', name: 'Private', message: 'Private message' });
  assert.equal(s.events.length, 1);
  assert.deepEqual(Object.keys(s.events[0][2]).sort(), ['contact_method', 'content_group', 'cta_location', 'enquiry_category', 'page_location', 'page_referrer', 'page_title', 'page_type', 'send_to']);
  assert.equal(s.events[0][2].page_location, 'https://www.hamzashakeel.ca/blog');
  assert.ok(!JSON.stringify(s.events).includes('private@example.com'));
  s.api.trackEvent('unapproved_event', { category: 'project' }); assert.equal(s.events.length, 1);
  s.window.location.pathname = '/personal-value'; s.api.trackEvent('contact_click', { location: 'invalid', category: 'invalid' });
  assert.equal(s.events.length, 1, 'unknown paths should not inflate home views');
});
test('all existing custom events remain available without a saved preference', () => {
  const s = setup();
  for (const event of ['contact_click', 'generate_lead', 'contact_submit_error', 'social_click', 'phone_click']) {
    s.api.trackEvent(event, { location: 'dock', category: 'job' });
  }
  assert.equal(s.events.length, 5);
  assert.ok(s.events.every(event => event[2].send_to === 'G-1BKHGCCN3E'));
});
test('custom events require production initialization and respect browser opt-out', () => {
  const s = setup();
  s.window.portfolioAnalytics.enabled = false;
  s.api.trackEvent('contact_click');
  s.window.portfolioAnalytics.enabled = true;
  s.window.portfolioAnalytics.ready = false;
  s.api.trackEvent('contact_click');
  s.window.portfolioAnalytics.ready = true;
  s.window['ga-disable-G-1BKHGCCN3E'] = true;
  s.api.trackEvent('contact_click');
  delete s.window.portfolioAnalytics;
  s.api.trackEvent('contact_click');
  assert.equal(s.events.length, 0);
});

test('Business Profile enquiries report only fixed labels and the public page path', () => {
  const s = setup();
  s.window.portfolioAnalytics.paths.push('/google-business-profile-help');
  s.window.location.pathname = '/google-business-profile-help';
  s.api.trackEvent('generate_lead', {
    category: 'business_profile', location: 'business_profile',
    name: 'Private owner', email: 'owner@example.com',
    profileUrl: 'https://maps.google.com/private-business', message: 'Private issue details',
  });
  assert.equal(s.events[0][2].enquiry_category, 'business_profile');
  assert.equal(s.events[0][2].page_location, 'https://www.hamzashakeel.ca/google-business-profile-help');
  assert.equal(s.events[0][2].cta_location, 'business_profile');
  assert.ok(!JSON.stringify(s.events).includes('Private'));
  assert.ok(!JSON.stringify(s.events).includes('owner@example.com'));
  assert.ok(!JSON.stringify(s.events).includes('maps.google.com'));
});

test('one page view per navigation, no duplicate renders and only known referrer origins', () => {
  const { api, window, events } = setup();
  const note = '/blog/sample', service = '/services/repair';
  window.portfolioAnalytics.paths.push(note, service);
  for (const path of [note, note, service, note, service]) {
    window.location.pathname = path;
    api.recordPage(path, 'https://www.bing.com/search?q=private');
  }
  assert.deepEqual(events.map(e => e[1]), ['page_view', 'page_view', 'service_view', 'page_view', 'page_view', 'service_view']);
  assert.equal(events[0][2].page_referrer, 'https://bing.com/');
  assert.equal(events[1][2].page_referrer, window.location.origin + note);
  assert.equal(events[1][2].service_name, 'repair');
  assert.equal(api.referral('https://private.google.com/'), '');
  assert.equal(api.referral('https://chatgpt.com/c/private'), 'https://chatgpt.com/');
  assert.equal(api.referral('https://www.hamzashakeel.ca/blog'), '');
  assert.ok(!JSON.stringify(events).includes('private'));
});
test('one contextual action, safe destination and no submitted fields', () => {
  const { api, window, events } = setup();
  window.portfolioAnalytics.paths.push('/blog/example', '/services/design');
  window.location.pathname = '/blog/example';
  api.trackEvent(api.contactEvent(), { location: 'article' });
  api.trackEvent('note_to_service_click', { destination: '/services/design' });
  api.trackEvent('note_to_service_click', { destination: '/services/private' });
  assert.equal(events[0][1], 'note_to_contact_click');
  assert.equal(events[1][2].service_name, 'design');
  assert.equal(events[2][2].service_name, undefined);
  window.location.pathname = '/services/design';
  assert.equal(api.contactEvent(), 'service_cta_click');
  window.location.origin = 'https://preview.vercel.app';
  api.trackEvent('generate_lead');
  assert.equal(events.length, 3);
});

test('public note metadata accompanies engagement and one-hop service enquiries only', () => {
  const { api, window, events } = setup();
  const note = '/blog/wordpress-stuck-in-maintenance-mode', service = '/services/wordpress-development-toronto-mississauga';
  window.portfolioAnalytics.paths.push(note, service);
  const visit = path => {
    window.location.pathname = path;
    api.recordPage(path, 'https://www.google.ca/search?q=private');
  };
  visit(note);
  api.trackEvent('note_engaged');
  api.trackEvent('note_to_service_click', { destination: service });
  visit(service);
  api.trackEvent('generate_lead', { category: 'project' });
  for (const [, , params] of events) {
    assert.equal(params.article_slug, 'wordpress-stuck-in-maintenance-mode');
    assert.equal(params.content_topic, 'site_outage');
    assert.equal(params.service_category, 'wordpress');
    assert.ok(!JSON.stringify(params).includes('private'));
  }
  assert.equal(events[0][2].page_referrer, 'https://google.ca/');
  visit('/');
  visit(service);
  assert.equal(events.at(-1)[2].article_slug, undefined);
  assert.equal(events.at(-1)[2].content_topic, undefined);
  assert.equal(events.at(-1)[2].service_category, 'wordpress');
});

test('all owner guides report only fixed topic and service dimensions on direct enquiries', () => {
  const { api, window, events } = setup();
  const guides = fs.readdirSync('content').filter(file => file.endsWith('.mdx') &&
    /^publishedAt: "2026-12-1[78]"$/m.test(fs.readFileSync('content/' + file, 'utf8')));
  assert.ok(guides.length >= 20);
  for (const name of guides) {
    const slug = name.slice(0, -4);
    const path = '/blog/' + slug;
    window.portfolioAnalytics.paths.push(path);
    window.location.pathname = path;
    api.recordPage(path, '');
    api.trackEvent('generate_lead', { location: 'inline', message: 'Private' });
    const params = events.at(-1)[2];
    assert.equal(params.article_slug, slug);
    assert.equal(params.content_group, 'Customer notes');
    assert.match(params.content_topic, /^[a-z_]+$/);
    assert.match(params.service_category, /^(design|wordpress|repair|maintenance|web_apps|ai_support|shopify|woocommerce)$/);
    assert.ok(!JSON.stringify(params).includes('Private'));
  }
});

test('group website work by decision and distinguish Shopify problem from general repair destination', () => {
  const { api, window, events } = setup();
  assert.equal(api.contentGroup('/'), 'Homepage');
  assert.equal(api.contentGroup('/blog/database-changes-need-a-delivery-plan'), 'Technical notes');
  assert.equal(api.contentGroup('/services/vibe-coding-support'), 'AI-built website support');
  assert.equal(api.contentGroup('/projects/production-operations-platform'), 'Portfolio projects');
  const note = '/blog/shopify-local-delivery-missing', service = '/services/website-repair-toronto';
  window.portfolioAnalytics.paths.push(note, service);
  window.location.pathname = note;
  api.recordPage(note, '');
  api.trackEvent('note_to_service_click', { destination: service });
  assert.equal(events.at(-1)[2].service_category, 'shopify');
  assert.equal(events.at(-1)[2].service_name, 'website-repair-toronto');
});
