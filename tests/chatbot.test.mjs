/* Zero-dependency regression test for Yuevaan AI chatbot & fuzzy matcher.
 * Run with: node tests/chatbot.test.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const kbSrc = fs.readFileSync(path.join(rootDir, 'chatbot', 'knowledge.js'), 'utf8');
const botSrc = fs.readFileSync(path.join(rootDir, 'chatbot', 'chatbot.js'), 'utf8');

// Security invariants
assert.ok(!/\.innerHTML\b/.test(botSrc), 'chatbot.js must never use .innerHTML');
assert.ok(!/\blocalStorage\b|\bsessionStorage\b/.test(botSrc), 'chatbot.js must not write browser storage');

class MockElement {
  constructor(tag) {
    this.tagName = tag.toUpperCase();
    this.children = [];
    this.attributes = {};
    this.dataset = {};
    this.listeners = {};
    this.classList = {
      _set: new Set(),
      add: (...c) => c.forEach(x => this.classList._set.add(x)),
      remove: (...c) => c.forEach(x => this.classList._set.delete(x)),
      toggle: (c, force) => {
        const next = force !== undefined ? Boolean(force) : !this.classList._set.has(c);
        if (next) this.classList._set.add(c); else this.classList._set.delete(c);
        return next;
      },
      contains: c => this.classList._set.has(c),
    };
    this._text = '';
    this.className = '';
    this.value = '';
    this.href = '';
    this.disabled = false;
    this.scrollTop = 0;
    this.scrollHeight = 100;
  }
  set textContent(v) { this._text = String(v); if (v === '') this.children = []; }
  get textContent() {
    return this.children.length ? this._text + this.children.map(c => c.textContent).join(' ') : this._text;
  }
  get childElementCount() { return this.children.filter(c => c instanceof MockElement).length; }
  setAttribute(k, v) { this.attributes[k] = String(v); }
  getAttribute(k) { return this.attributes[k]; }
  appendChild(c) { this.children.push(c); c.parentNode = this; return c; }
  append(...nodes) { nodes.forEach(n => this.appendChild(n)); }
  remove() {
    if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(c => c !== this);
  }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  dispatch(type, evt = {}) {
    evt.preventDefault ||= () => {};
    (this.listeners[type] || []).forEach(fn => fn(evt));
  }
  querySelectorAll(sel) {
    const cls = sel.startsWith('.') ? sel.slice(1) : null;
    const out = [];
    const walk = node => {
      for (const c of node.children) {
        if (!(c instanceof MockElement)) continue;
        if (cls && c.className && c.className.split(/\s+/).includes(cls)) out.push(c);
        walk(c);
      }
    };
    walk(this);
    return out;
  }
  contains(node) {
    if (node === this) return true;
    return this.children.some(c => c instanceof MockElement && c.contains(node));
  }
  focus() {}
}

const chatRoot = new MockElement('div');
const chatFab = new MockElement('a');
chatRoot.appendChild(chatFab);

const sandbox = {
  window: {
    location: { origin: 'https://yuevaanconsultancy.bt' },
    matchMedia: () => ({ matches: true }),
  },
  document: {
    getElementById: id => ({ aiChatRoot: chatRoot, chatFab, portfolioGrid: {}, enquiry: {} }[id] || null),
    createElement: tag => new MockElement(tag),
    createElementNS: (_ns, tag) => new MockElement(tag),
    createTextNode: txt => ({ textContent: String(txt) }),
    addEventListener: () => {},
    querySelectorAll: () => [],
  },
  navigator: { clipboard: { writeText: async () => {} } },
  Intl,
  Date,
  Uint16Array,
  encodeURIComponent,
  setTimeout,
  clearTimeout,
  setInterval: () => 0,
  requestAnimationFrame: fn => fn(),
  console,
};

vm.runInNewContext(kbSrc, sandbox);
vm.runInNewContext(botSrc, sandbox);

chatFab.dispatch('click');
const panel = chatRoot.children.find(c => c.id === 'aiChatPanel');
const log = panel.children[1];
const form = panel.children[2].children[0];
const input = form.children[0];

const greeting = log.querySelectorAll('.chat-msg')[0].textContent;
assert.ok(greeting.includes('Kuzuzangpo! I am the Yuevaan AI Assistant. How can I help you?'));

async function ask(q) {
  input.value = q;
  form.dispatch('submit');
  await new Promise(r => setTimeout(r, 60));
  const msgs = log.querySelectorAll('.chat-msg');
  return msgs[msgs.length - 1].textContent;
}

const cases = [
  // Exact & regression queries
  ['What are your office hours?', 'Monday – Friday'],
  ['Can you connect our existing systems?', 'API'],
  ['Can you send a proposal for a tender?', 'tender/RFP'],
  // Fuzzy typo queries
  ['what servies do you offfer?', 'six in-house practices'],
  ['show me your proejcts', '19 featured systems'],
  ['wat r ur ofice hurs', 'Monday – Friday'],
  ['can i get a qoute', 'scoped transparently'],
  ['how to contct you', 'NPPF Building'],
  ['tell me about uncef app', 'Child Mandala App'],
  ['kuzuzangp', 'I am the Yuevaan AI Assistant'],
  ['do you do aws migraton', 'AWS cloud infrastructure'],
  ['tell me about barcod app', 'Bank of Bhutan'],
  ['zerowast mobile app', 'Bhutan Zerowaste App'],
  ['druk schol system', 'School Management System — Druk School'],
  ['inves bhutn portal', 'Invest Bhutan (2024)'],
  ['ricbl inusrance app', 'RICBL Mobile Application'],
  ['any intership or vacncy?', 'Send your CV'],
  ['whats your emial', 'info@yuevaanconsultancy.bt'],
  // Anti-false-positive fallback checks
  ['banana helicopter quantum', 'I am not sure about that yet'],
  ['for over word date', 'I am not sure about that yet'],
];

for (const [query, expected] of cases) {
  const reply = await ask(query);
  assert.ok(reply.includes(expected), `Query "${query}" failed. Expected "${expected}", got: ${reply}`);
}

console.log(`Passed ${cases.length}/${cases.length} chatbot exact, fuzzy & fallback tests.`);

// Nested 404 URL path check: chatbot assets & links must resolve from site root, not relative subpath
{
  const root404 = new MockElement('div');
  const fab404 = new MockElement('a');
  root404.appendChild(fab404);
  const sandbox404 = {
    window: {
      location: { protocol: 'https:', origin: 'https://yuevaanconsultancy.bt', pathname: '/blog/missing' },
      matchMedia: () => ({ matches: true }),
    },
    document: {
      currentScript: { src: 'https://yuevaanconsultancy.bt/chatbot/chatbot.js' },
      getElementById: id => ({ aiChatRoot: root404, chatFab: fab404 }[id] || null),
      createElement: tag => new MockElement(tag),
      createElementNS: (_ns, tag) => new MockElement(tag),
      createTextNode: txt => ({ textContent: String(txt) }),
      addEventListener: () => {},
      querySelectorAll: () => [],
    },
    navigator: { clipboard: { writeText: async () => {} } },
    URL,
    Intl,
    Date,
    Uint16Array,
    encodeURIComponent,
    setTimeout,
    clearTimeout,
    setInterval: () => 0,
    requestAnimationFrame: fn => fn(),
    console,
  };
  vm.runInNewContext(kbSrc, sandbox404);
  vm.runInNewContext(botSrc, sandbox404);

  const panel404 = root404.children.find(c => c.id === 'aiChatPanel');
  const allNodes = [];
  const collect = n => { if (n instanceof MockElement) { allNodes.push(n); n.children.forEach(collect); } };
  collect(panel404);

  const logoImg = allNodes.find(n => n.tagName === 'IMG');
  const contactAnchor = allNodes.find(n => n.tagName === 'A' && n.href.includes('#contact'));
  const privacyAnchor = allNodes.find(n => n.tagName === 'A' && n.href.includes('privacy.html'));
  assert.equal(logoImg.src, '/images/yuevaanlogo-removebg-preview.webp', '404 chatbot avatar must be root-relative');
  assert.equal(contactAnchor.href, '/#contact', '404 chatbot contact link must be root-relative');
  assert.equal(privacyAnchor.href, '/privacy.html', '404 chatbot privacy link must be root-relative');
  console.log('Passed nested 404 root-relative chatbot path checks.');
}
