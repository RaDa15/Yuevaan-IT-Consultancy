/* Zero-dependency regression tests for preloader, enquiry form, and cross-page HTML sync.
 * Run with: node tests/site.test.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(rootDir, rel), 'utf8');

const themeInitSrc = read('theme-init.js');
const scriptSrc = read('script.js');

/* ---------- 1. theme-init.js preloader failsafe ---------- */
{
  let removed = false;
  const scheduled = [];
  const preloader = {
    classList: { contains: () => false },
    remove: () => { removed = true; },
  };
  const sandbox = {
    document: {
      documentElement: { classList: { add: () => {} }, dataset: {} },
      getElementById: id => (id === 'preloader' ? preloader : null),
    },
    localStorage: { getItem: () => null },
    window: { addEventListener: () => {} },
    HTMLImageElement: class {},
    setTimeout: (fn, ms) => { scheduled.push({ fn, ms }); return 1; },
  };
  vm.runInNewContext(themeInitSrc, sandbox);

  const failsafe = scheduled.find(t => t.ms >= 4000);
  assert.ok(failsafe, 'theme-init.js must schedule a preloader failsafe timer');
  assert.equal(removed, false);
  failsafe.fn();
  assert.equal(removed, true, 'failsafe must remove stuck preloader if script.js fails');
}

/* ---------- 2. script.js preloader monotonic progress & enquiry mailto ---------- */
{
  let nowMs = 0;
  const rafQueue = [];
  const winListeners = {};
  const formListeners = {};
  const bodyChildren = [];
  let navigatedUrl = '';

  const makeEl = (id = '') => {
    const classes = new Set();
    const attrs = {};
    const el = {
      id,
      tagName: 'DIV',
      style: { setProperty: () => {}, transform: '' },
      dataset: {},
      textContent: '',
      className: '',
      value: '',
      parentNode: { removeChild: () => {} },
      classList: {
        add: (...c) => c.forEach(x => classes.add(x)),
        remove: (...c) => c.forEach(x => classes.delete(x)),
        toggle: (c, f) => (f === undefined ? (classes.has(c) ? (classes.delete(c), false) : (classes.add(c), true)) : (f ? classes.add(c) : classes.delete(c), Boolean(f))),
        contains: c => classes.has(c),
      },
      setAttribute: (k, v) => { attrs[k] = String(v); },
      getAttribute: k => attrs[k],
      addEventListener: () => {},
      append: (...nodes) => nodes.forEach(n => el.children.push(n)),
      appendChild: n => { el.children.push(n); return n; },
      children: [],
      remove: () => { el.parentNode = null; },
      focus: () => {},
      querySelector: () => null,
      querySelectorAll: () => [],
    };
    return el;
  };

  const preloader = makeEl('preloader');
  const preloaderProgress = makeEl('preloaderProgress');
  const preloaderFill = makeEl('preloaderFill');
  const preloaderPct = makeEl('preloaderPct');

  const fields = {
    name: { value: '  Karma Dorji  ' },
    organisation: { value: 'Ministry of IT' },
    email: { value: 'karma@gov.bt' },
    phone: { value: '+975-17123456' },
    service: { value: 'Web application' },
    timeline: { value: 'Within 3 months' },
    message: { value: 'We need a national registry portal for citizen services.' },
    company_url: { value: '' },
  };

  let formValid = true;
  let formResetCalled = false;
  const enquiryForm = {
    noValidate: false,
    elements: { namedItem: k => fields[k] || null },
    checkValidity: () => formValid,
    reset: () => { formResetCalled = true; },
    querySelector: () => ({ focus: () => {} }),
    addEventListener: (type, fn) => { (formListeners[type] ||= []).push(fn); },
  };

  const elementsById = {
    preloader,
    preloaderProgress,
    preloaderFill,
    preloaderPct,
    enquiry: enquiryForm,
  };

  const win = {
    matchMedia: () => ({ matches: false }),
    addEventListener: (type, fn) => { (winListeners[type] ||= []).push(fn); },
    dispatchEvent: () => {},
    scrollY: 0,
    innerWidth: 1280,
    innerHeight: 800,
    location: {
      get href() { return navigatedUrl; },
      set href(v) { navigatedUrl = String(v); },
      hash: '',
      pathname: '/',
      search: '',
    },
  };
  win.self = win;
  win.top = win;

  let fakeNow = 100000;
  const FakeDate = class extends Date {
    static now() { return fakeNow; }
  };

  const sandbox = {
    window: win,
    document: {
      readyState: 'interactive',
      documentElement: { classList: { add: () => {} }, dataset: { theme: 'dark' }, scrollHeight: 2000 },
      body: {
        appendChild: el => {
          bodyChildren.push(el);
          if (el.id) elementsById[el.id] = el;
          return el;
        },
      },
      getElementById: id => elementsById[id] || null,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: () => makeEl(),
      fonts: null,
    },
    performance: { now: () => nowMs },
    requestAnimationFrame: fn => { rafQueue.push(fn); return rafQueue.length; },
    setTimeout: () => 1,
    clearTimeout: () => {},
    Event: class { constructor(t) { this.type = t; } },
    Date: FakeDate,
    encodeURIComponent,
    console,
  };

  vm.runInNewContext(scriptSrc, sandbox);

  // Verify preloader never drops backwards when window.load fires early (at 200ms)
  let prevPct = 0;
  for (let step = 0; step < 45 && rafQueue.length; step += 1) {
    nowMs += 50;
    if (nowMs === 200) (winListeners.load || []).forEach(fn => fn());
    const fn = rafQueue.shift();
    fn(nowMs);
    const pct = parseInt(preloaderPct.textContent, 10) || 0;
    assert.ok(pct >= prevPct, `Preloader dropped backwards from ${prevPct}% to ${pct}%`);
    prevPct = pct;
  }
  assert.equal(prevPct, 100, 'Preloader should reach 100%');

  // Verify honeypot silently drops submission
  fields.company_url.value = 'https://spam.example';
  formListeners.submit[0]({ preventDefault: () => {} });
  assert.equal(navigatedUrl, '', 'Honeypot submission must not open mailto:');
  fields.company_url.value = '';

  // Verify normal enquiry opens mailto: without wiping form
  formListeners.submit[0]({ preventDefault: () => {} });
  assert.ok(navigatedUrl.startsWith('mailto:info@yuevaanconsultancy.bt?subject='), 'Valid enquiry must open mailto:');
  assert.ok(navigatedUrl.includes('Karma%20Dorji'), 'mailto: must include trimmed name');
  assert.equal(formResetCalled, false, 'mailto: submit must not wipe form inputs');

  // Verify long message is truncated to stay under 1900 chars
  fakeNow += 5000;
  navigatedUrl = '';
  fields.message.value = 'Need system integration & API support! '.repeat(60);
  formListeners.submit[0]({ preventDefault: () => {} });
  assert.ok(navigatedUrl.startsWith('mailto:info@yuevaanconsultancy.bt?'), 'Long enquiry must still open mailto:');
  assert.ok(navigatedUrl.length <= 1900, `mailto: URL too long (${navigatedUrl.length} chars)`);
  assert.ok(navigatedUrl.includes('Truncated'), 'Truncated mailto: should include truncation notice');
}

/* ---------- 3. Cross-page HTML sync & 404 root-relative path check ---------- */
{
  const pages = ['index.html', 'privacy.html', 'terms.html', '404.html'];
  const contents = Object.fromEntries(pages.map(p => [p, read(p)]));

  for (const page of pages) {
    const html = contents[page];
    assert.ok(html.includes('tel:+97517585383'), `${page} missing primary phone`);
    assert.ok(html.includes('tel:+97502341120'), `${page} missing office landline`);
    assert.ok(html.includes('mailto:info@yuevaanconsultancy.bt'), `${page} missing primary email`);
    assert.ok(html.includes('https://wa.me/97517585383'), `${page} missing WhatsApp link`);
    assert.ok(html.includes('id="chatFab"') && html.includes('rx="3.5"'), `${page} missing robot chat FAB`);
    assert.ok(!html.includes('id="formStatus"'), `${page} must not contain dead #formStatus`);
    assert.ok(!html.includes('blob:'), `${page} CSP must not include obsolete blob:`);
  }

  // 404.html must use root-relative paths so nested missing URLs render properly
  const notFound = contents['404.html'];
  assert.ok(notFound.includes('href="/style.css"'), '404.html must use root-relative /style.css');
  assert.ok(notFound.includes('src="/script.js"'), '404.html must use root-relative /script.js');
  assert.ok(notFound.includes('href="/"'), '404.html must link home to /');
  assert.ok(!/href="\.\/|src="images\/|href="images\/|href="style\.css"|src="script\.js"/.test(notFound),
    '404.html must not contain relative asset or home paths');
}

console.log('Passed all site tests (preloader, enquiry mailto, cross-page sync, 404 paths).');
