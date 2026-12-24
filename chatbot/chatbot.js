/* Yuevaan AI Assistant — Standalone Widget & Damerau-Levenshtein Fuzzy Engine
   Zero dependencies · Zero innerHTML · Zero storage writes · Strict CSP compliant
   Reads company knowledge from window.YUEVAAN_CHAT_KB (chatbot/knowledge.js). */
(() => {
  'use strict';

  const KB = window.YUEVAAN_CHAT_KB;
  const chatRoot = document.getElementById('aiChatRoot');
  const chatFab = document.getElementById('chatFab');
  if (!KB || !chatRoot || !chatFab) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const MAX_INPUT_LENGTH = 500;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const WHATSAPP_URL = KB.whatsappUrl || 'https://wa.me/97517585383';
  const OFFICE_TZ = KB.officeTimezone || 'Asia/Thimphu';
  const isHomePage = Boolean(document.getElementById('portfolioGrid') && document.getElementById('enquiry'));
  const rootPrefix = (() => {
    try {
      if (window.location && window.location.protocol === 'file:') return '';
      const scriptEl = document.currentScript ||
        Array.from(document.querySelectorAll('script[src]')).find(s => /chatbot\/chatbot\.js/.test(s.src || ''));
      if (scriptEl && scriptEl.src) {
        const resolved = new URL('../', scriptEl.src);
        if (!window.location || resolved.origin === window.location.origin) {
          return resolved.pathname.endsWith('/') ? resolved.pathname : `${resolved.pathname}/`;
        }
      }
      return '/';
    } catch {
      return '';
    }
  })();
  const pageHref = path => `${rootPrefix}${path}`;
  const sectionHref = id => (isHomePage ? `#${id}` : `${rootPrefix || './'}#${id}`);

  /* ---------- 1. Live Bhutan office hours ---------- */
  const isOfficeOpen = () => {
    try {
      const parts = {};
      new Intl.DateTimeFormat('en-US', {
        timeZone: OFFICE_TZ,
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      })
        .formatToParts(new Date())
        .forEach(p => {
          parts[p.type] = p.value;
        });
      const day = (parts.weekday || '').toLowerCase();
      const mins = Number(parts.hour) * 60 + Number(parts.minute);
      if (!Number.isFinite(mins)) return true;
      if (['mon', 'tue', 'wed', 'thu', 'fri'].includes(day)) return mins >= 9 * 60 && mins < 17 * 60;
      if (day === 'sat') return mins >= 9 * 60 && mins < 13 * 60;
      return false;
    } catch {
      return true;
    }
  };

  /* ---------- 2. Multi-turn WhatsApp handoff ---------- */
  const recentQuestions = [];
  const buildWhatsAppUrl = questions => {
    const baseText = `Hello ${KB.company}, I came from your website chat.`;
    const list = (Array.isArray(questions) ? questions : [questions])
      .map(q => String(q || '').trim())
      .filter(Boolean)
      .slice(-2);
    if (!list.length) return `${WHATSAPP_URL}?text=${encodeURIComponent(baseText)}`;
    const summary = list.join(' | ').slice(0, 220);
    const label = list.length > 1 ? 'Topics discussed' : 'My question';
    return `${WHATSAPP_URL}?text=${encodeURIComponent(`${baseText} ${label}: ${summary}`)}`;
  };

  /* ---------- 3. Damerau-Levenshtein Fuzzy Matching (FuzzyWuzzy-style) ---------- */
  const STOPWORDS = new Set([
    'what', 'when', 'where', 'which', 'with', 'from', 'that', 'this', 'have', 'does',
    'your', 'they', 'them', 'their', 'there', 'here', 'about', 'would', 'could', 'should',
    'please', 'need', 'want', 'into', 'some', 'more', 'very', 'just', 'like', 'know',
    'tell', 'give', 'make', 'much', 'many', 'also', 'only', 'than', 'then', 'were', 'been',
  ]);

  // Optimal String Alignment (Damerau-Levenshtein): counts insertions, deletions,
  // substitutions, and adjacent transpositions (e.g. "qoute" -> "quote" = 1).
  const editDistance = (a, b) => {
    const m = a.length;
    const n = b.length;
    if (a === b) return 0;
    if (m === 0) return n;
    if (n === 0) return m;

    const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
    for (let i = 0; i <= m; i += 1) dp[i][0] = i;
    for (let j = 0; j <= n; j += 1) dp[0][j] = j;

    for (let i = 1; i <= m; i += 1) {
      const ca = a.charCodeAt(i - 1);
      for (let j = 1; j <= n; j += 1) {
        const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
        let best = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
        if (
          i > 1 &&
          j > 1 &&
          ca === b.charCodeAt(j - 2) &&
          a.charCodeAt(i - 2) === b.charCodeAt(j - 1)
        ) {
          best = Math.min(best, dp[i - 2][j - 2] + 1);
        }
        dp[i][j] = best;
      }
    }
    return dp[m][n];
  };

  // Returns similarity ratio in [0, 1] when a typo match qualifies, or 0 otherwise.
  const fuzzyTokenRatio = (token, keyword) => {
    if (token === keyword) return 1;
    if (token.length < 4 || keyword.length < 4) return 0;
    if (STOPWORDS.has(token)) return 0;

    const maxLen = Math.max(token.length, keyword.length);
    const maxDist = maxLen <= 5 ? 1 : 2;
    if (Math.abs(token.length - keyword.length) > maxDist) return 0;

    const dist = editDistance(token, keyword);
    if (dist > maxDist) return 0;

    // For short 4-letter keywords, only allow pure adjacent transposition (e.g. "opne" -> "open")
    if (keyword.length === 4) {
      if (token.length !== 4 || dist !== 1) return 0;
      const sortedA = token.split('').sort().join('');
      const sortedB = keyword.split('').sort().join('');
      return sortedA === sortedB ? 0.8 : 0;
    }

    const ratio = 1 - dist / maxLen;
    const minRatio = maxLen >= 10 ? 0.78 : 0.72;
    return ratio >= minRatio ? ratio : 0;
  };

  // Checks if every significant word in a multi-word phrase matches a query token (exact or fuzzy)
  const fuzzyPhraseRatio = (tokens, phrase) => {
    const words = phrase
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(w => w.length >= 3 && !STOPWORDS.has(w));
    if (words.length < 2) return 0;

    let minRatio = 1;
    for (const w of words) {
      let bestWord = 0;
      for (const tok of tokens) {
        if (tok === w) {
          bestWord = 1;
          break;
        }
        const r = fuzzyTokenRatio(tok, w);
        if (r > bestWord) bestWord = r;
      }
      if (bestWord === 0) return 0;
      if (bestWord < minRatio) minRatio = bestWord;
    }
    return minRatio;
  };

  const hasExactKeywordMatch = (q, tokens, kw) => {
    if (kw.includes(' ') || kw.includes('-')) {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(q);
    }
    return tokens.includes(kw);
  };

  const fillTemplate = text => {
    const open = isOfficeOpen();
    return String(text)
      .replace(/\{status\}/g, open ? 'open' : 'closed')
      .replace(/\{hoursSummary\}/g, KB.officeHoursSummary || '');
  };

  const hydrateActions = rawActions =>
    (rawActions || []).map(act => {
      if (act.copy) return { label: act.label, copy: act.copy };
      if (act.whatsapp) {
        return { label: act.label, href: buildWhatsAppUrl(recentQuestions), whatsapp: true };
      }
      const href = act.section
        ? sectionHref(act.section)
        : (act.href === 'privacy.html' || act.href === 'terms.html')
          ? pageHref(act.href)
          : act.href;
      return {
        label: act.label,
        href,
        filter: act.filter,
        service: act.service,
      };
    });

  const buildReplyFromDef = def => ({
    paragraphs: (def.paragraphs || []).map(fillTemplate),
    bullets: (def.bullets || []).map(fillTemplate),
    actions: hydrateActions(def.actions),
    followups: def.followups || [],
  });

  const getLocalReply = rawText => {
    const q = rawText.toLowerCase().trim();
    const tokens = q.split(/[^a-z0-9]+/).filter(Boolean);
    const projects = KB.projects || [];
    const intents = KB.intents || [];

    // 1a. Exact match on specific featured project names
    for (const proj of projects) {
      if (proj.keys.some(k => hasExactKeywordMatch(q, tokens, k))) {
        return {
          paragraphs: [proj.text],
          actions: [
            { label: 'View in Portfolio', href: sectionHref('portfolio'), filter: proj.filter },
            { label: 'Discuss a Similar Project', href: sectionHref('contact'), service: proj.service },
          ],
          followups: KB.projectFollowups || [],
        };
      }
    }

    // 1b. Fuzzy match on specific featured projects (length >= 5 or multi-word phrases)
    let bestProj = null;
    let bestProjRatio = 0;
    for (const proj of projects) {
      for (const k of proj.keys) {
        let ratio = 0;
        if (k.includes(' ') || k.includes('-')) {
          ratio = fuzzyPhraseRatio(tokens, k);
        } else if (k.length >= 5) {
          for (const tok of tokens) {
            const r = fuzzyTokenRatio(tok, k);
            if (r > ratio) ratio = r;
          }
        }
        if (ratio > bestProjRatio) {
          bestProjRatio = ratio;
          bestProj = proj;
        }
      }
    }
    if (bestProj && bestProjRatio >= 0.75) {
      return {
        paragraphs: [bestProj.text],
        actions: [
          { label: 'View in Portfolio', href: sectionHref('portfolio'), filter: bestProj.filter },
          { label: 'Discuss a Similar Project', href: sectionHref('contact'), service: bestProj.service },
        ],
        followups: KB.projectFollowups || [],
      };
    }

    // 2. Score general intents: exact phrases (+3), exact tokens (+2), stems (+1.2), fuzzy (+1.5*ratio)
    let bestIntent = null;
    let bestScore = 0;

    for (const intent of intents) {
      let score = 0;
      const matchedTokens = new Set();

      // Pass 1: exact phrases (+3) and exact tokens (+2)
      for (const kw of intent.keywords) {
        if (kw.includes(' ')) {
          if (q.includes(kw)) {
            score += 3;
            kw.split(/[^a-z0-9]+/).forEach(w => w && matchedTokens.add(w));
          }
        } else if (tokens.includes(kw) && !matchedTokens.has(kw)) {
          matchedTokens.add(kw);
          score += 2;
        }
      }

      // Pass 2: stem/partial matches (+1.2) for tokens not yet matched
      for (const kw of intent.keywords) {
        if (!kw.includes(' ') && kw.length >= 4) {
          const partial = tokens.find(tok => tok.includes(kw) && !matchedTokens.has(tok));
          if (partial) {
            matchedTokens.add(partial);
            score += 1.2;
          }
        }
      }

      // Pass 3: FuzzyWuzzy-style Damerau-Levenshtein matching for typos
      for (const kw of intent.keywords) {
        if (kw.includes(' ')) {
          if (!q.includes(kw)) {
            const pr = fuzzyPhraseRatio(tokens, kw);
            if (pr > 0) score += 2.2 * pr;
          }
        } else if (kw.length >= 4) {
          let bestTok = null;
          let bestTokRatio = 0;
          for (const tok of tokens) {
            if (matchedTokens.has(tok)) continue;
            const r = fuzzyTokenRatio(tok, kw);
            if (r > bestTokRatio) {
              bestTokRatio = r;
              bestTok = tok;
            }
          }
          if (bestTok && bestTokRatio > 0) {
            matchedTokens.add(bestTok);
            score += 1.5 * bestTokRatio;
          }
        }
      }

      if (score > bestScore) {
        bestScore = score;
        bestIntent = intent;
      }
    }

    if (bestIntent && bestScore > 0) {
      return buildReplyFromDef(bestIntent);
    }

    // 3. Helpful fallback
    return buildReplyFromDef(KB.fallback);
  };

  /* ---------- 4. Build widget DOM (zero innerHTML) ---------- */
  const makeSvg = (width, height, paths) => {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    paths.forEach(def => {
      const el = document.createElementNS(SVG_NS, def.tag || 'path');
      Object.entries(def).forEach(([k, v]) => {
        if (k !== 'tag') el.setAttribute(k, v);
      });
      svg.appendChild(el);
    });
    return svg;
  };

  const ICON_PATHS = {
    services: [
      { tag: 'rect', x: '3', y: '3', width: '7', height: '7', rx: '1.5' },
      { tag: 'rect', x: '14', y: '3', width: '7', height: '7', rx: '1.5' },
      { tag: 'rect', x: '14', y: '14', width: '7', height: '7', rx: '1.5' },
      { tag: 'rect', x: '3', y: '14', width: '7', height: '7', rx: '1.5' },
    ],
    portfolio: [
      { d: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z' },
    ],
    process: [
      { tag: 'circle', cx: '12', cy: '12', r: '9' },
      { d: 'm15.5 8.5-2.2 5.2-5.2 2.2 2.2-5.2 5.2-2.2z' },
    ],
    hours: [
      { tag: 'circle', cx: '12', cy: '12', r: '9' },
      { d: 'M12 7v5l3 2' },
    ],
    quote: [
      { d: 'M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 17 0z' },
    ],
    copy: [
      { tag: 'rect', x: '9', y: '9', width: '13', height: '13', rx: '2' },
      { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' },
    ],
    check: [
      { d: 'M20 6 9 17l-5-5' },
    ],
    contact: [
      { tag: 'rect', x: '2', y: '4', width: '20', height: '16', rx: '2' },
      { d: 'm22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7' },
    ],
  };

  const panel = document.createElement('div');
  panel.className = 'chat-panel';
  panel.id = 'aiChatPanel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Yuevaan AI Assistant');
  panel.setAttribute('aria-hidden', 'true');

  // Header
  const head = document.createElement('div');
  head.className = 'chat-head';

  const headId = document.createElement('div');
  headId.className = 'chat-head-id';

  const makeBrandLogoImg = size => {
    const img = document.createElement('img');
    img.src = pageHref('images/yuevaanlogo-removebg-preview.webp');
    img.alt = '';
    img.width = size;
    img.height = size;
    img.decoding = 'async';
    img.addEventListener(
      'error',
      () => {
        img.src = pageHref('images/yuevaanlogo-removebg-preview.png');
      },
      { once: true }
    );
    return img;
  };

  const avatar = document.createElement('span');
  avatar.className = 'chat-avatar';
  avatar.setAttribute('aria-hidden', 'true');
  avatar.appendChild(makeBrandLogoImg(34));

  const titleWrap = document.createElement('div');
  titleWrap.className = 'chat-title-wrap';
  const titleEl = document.createElement('h2');
  titleEl.className = 'chat-title';
  titleEl.textContent = 'Yuevaan AI';
  const subEl = document.createElement('p');
  subEl.className = 'chat-sub';
  const subDot = document.createElement('span');
  subDot.className = 'chat-sub-dot';
  subDot.setAttribute('aria-hidden', 'true');
  const subTxt = document.createElement('span');
  subEl.append(subDot, subTxt);
  titleWrap.append(titleEl, subEl);
  headId.append(avatar, titleWrap);

  const updateOfficeStatus = () => {
    const open = isOfficeOpen();
    subDot.classList.toggle('is-closed', !open);
    subTxt.textContent = open
      ? 'Online · Replies instantly'
      : 'Office closed · Leave an enquiry';
  };
  updateOfficeStatus();
  setInterval(updateOfficeStatus, 60000);

  const headActions = document.createElement('div');
  headActions.className = 'chat-head-actions';

  const contactBtn = document.createElement('a');
  contactBtn.className = 'chat-icon-btn';
  contactBtn.href = sectionHref('contact');
  contactBtn.setAttribute('aria-label', 'Send a project enquiry');
  contactBtn.title = 'Leave your details';
  contactBtn.appendChild(makeSvg(15, 15, ICON_PATHS.contact));

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'chat-icon-btn';
  resetBtn.setAttribute('aria-label', 'Start a new chat');
  resetBtn.title = 'New chat';
  resetBtn.appendChild(
    makeSvg(15, 15, [
      { d: 'M3 12a9 9 0 1 0 3-6.7L3 8' },
      { d: 'M3 3v5h5' },
    ])
  );

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'chat-icon-btn';
  closeBtn.setAttribute('aria-label', 'Close Yuevaan AI Assistant');
  closeBtn.title = 'Close';
  closeBtn.appendChild(
    makeSvg(16, 16, [
      { tag: 'line', x1: '18', y1: '6', x2: '6', y2: '18' },
      { tag: 'line', x1: '6', y1: '6', x2: '18', y2: '18' },
    ])
  );

  headActions.append(contactBtn, resetBtn, closeBtn);
  head.append(headId, headActions);

  // Message log
  const log = document.createElement('div');
  log.className = 'chat-log';
  log.setAttribute('role', 'log');
  log.setAttribute('aria-live', 'polite');
  log.setAttribute('aria-relevant', 'additions');

  // Composer
  const composer = document.createElement('div');
  composer.className = 'chat-composer';

  const chatForm = document.createElement('form');
  chatForm.className = 'chat-form';
  chatForm.setAttribute('autocomplete', 'off');

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'chat-input';
  input.maxLength = MAX_INPUT_LENGTH;
  input.placeholder = 'Type your message...';
  input.setAttribute('aria-label', 'Message Yuevaan AI');

  const sendBtn = document.createElement('button');
  sendBtn.type = 'submit';
  sendBtn.className = 'chat-send';
  sendBtn.disabled = true;
  sendBtn.setAttribute('aria-label', 'Send message');
  sendBtn.appendChild(
    makeSvg(16, 16, [
      { d: 'M22 2L11 13' },
      { d: 'M22 2l-7 20-4-9-9-4 20-7z' },
    ])
  );

  chatForm.append(input, sendBtn);

  const footNote = document.createElement('p');
  footNote.className = 'chat-foot-note';
  const privLink = document.createElement('a');
  privLink.href = pageHref('privacy.html');
  privLink.textContent = 'Privacy';
  const waLink = document.createElement('a');
  waLink.href = buildWhatsAppUrl([]);
  waLink.target = '_blank';
  waLink.rel = 'noopener noreferrer';
  waLink.textContent = 'WhatsApp';
  footNote.append(
    document.createTextNode('Yuevaan IT · '),
    waLink,
    document.createTextNode(' · '),
    privLink
  );

  composer.append(chatForm, footNote);
  panel.append(head, log, composer);
  chatRoot.appendChild(panel);

  /* ---------- 5. Messaging & interactions ---------- */
  let isBusy = false;
  let isOpen = false;
  let hasGreeted = false;

  const isSafeActionHref = href => {
    if (!href || typeof href !== 'string') return false;
    return (
      href.startsWith('#') ||
      href.startsWith('./#') ||
      (rootPrefix !== '' && href.startsWith(`${rootPrefix}#`)) ||
      href === pageHref('privacy.html') ||
      href === pageHref('terms.html') ||
      href === WHATSAPP_URL ||
      href.startsWith(`${WHATSAPP_URL}?text=`) ||
      href === `mailto:${KB.emailPrimary}` ||
      href === `tel:${String(KB.phonePrimary || '').replace(/[^+\d]/g, '')}`
    );
  };

  const scrollLogToBottom = () => {
    log.scrollTop = log.scrollHeight;
  };

  const syncSendState = () => {
    sendBtn.disabled = isBusy || !input.value.trim();
  };

  const formatTime = () => {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  };

  const makeBotAvatar = () => {
    const badge = document.createElement('span');
    badge.className = 'chat-msg-avatar';
    badge.setAttribute('aria-hidden', 'true');
    badge.appendChild(makeBrandLogoImg(22));
    return badge;
  };

  const appendFormattedBullet = (ul, text) => {
    const li = document.createElement('li');
    const dashIdx = text.indexOf(' — ');
    const colonIdx = text.indexOf(': ');
    if (dashIdx > 0 && dashIdx < 42) {
      const strong = document.createElement('strong');
      strong.textContent = text.slice(0, dashIdx);
      li.append(strong, document.createTextNode(text.slice(dashIdx)));
    } else if (colonIdx > 0 && colonIdx < 24) {
      const strong = document.createElement('strong');
      strong.textContent = text.slice(0, colonIdx + 1);
      li.append(strong, document.createTextNode(text.slice(colonIdx + 1)));
    } else {
      li.textContent = text;
    }
    ul.appendChild(li);
  };

  const clearPromptChips = () => {
    log.querySelectorAll('.chat-quick-replies').forEach(node => node.remove());
  };

  const appendPromptChips = (chips, isFollowup = false) => {
    if (!Array.isArray(chips) || !chips.length) return;
    clearPromptChips();
    const wrap = document.createElement('div');
    wrap.className = `chat-quick-replies${isFollowup ? ' is-followup' : ''}`;
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', isFollowup ? 'Suggested follow-up topics' : 'Suggested topics');
    chips.forEach(chip => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chat-quick-btn';
      btn.dataset.chatQuery = chip.query;
      if (chip.icon && ICON_PATHS[chip.icon]) {
        btn.appendChild(makeSvg(14, 14, ICON_PATHS[chip.icon]));
      }
      const txt = document.createElement('span');
      txt.textContent = chip.label;
      btn.appendChild(txt);
      wrap.appendChild(btn);
    });
    log.appendChild(wrap);
    scrollLogToBottom();
  };

  const appendMessage = (sender, payload) => {
    const isUser = sender === 'user';
    const wrap = document.createElement('div');
    wrap.className = `chat-msg ${isUser ? 'is-user' : 'is-bot'}`;

    if (!isUser) {
      wrap.appendChild(makeBotAvatar());
    }

    const body = document.createElement('div');
    body.className = 'chat-msg-body';

    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';

    if (typeof payload === 'string') {
      const p = document.createElement('p');
      p.textContent = payload;
      bubble.appendChild(p);
    } else {
      (payload.paragraphs || []).forEach(text => {
        const p = document.createElement('p');
        p.textContent = text;
        bubble.appendChild(p);
      });

      if (Array.isArray(payload.bullets) && payload.bullets.length) {
        const ul = document.createElement('ul');
        ul.className = 'chat-list';
        payload.bullets.forEach(item => appendFormattedBullet(ul, item));
        bubble.appendChild(ul);
      }

      if (Array.isArray(payload.actions) && payload.actions.length) {
        const actionsWrap = document.createElement('div');
        actionsWrap.className = 'chat-actions';
        payload.actions.forEach(act => {
          if (act.copy) {
            const copyBtn = document.createElement('button');
            copyBtn.type = 'button';
            copyBtn.className = 'chat-action-btn is-copy';
            copyBtn.dataset.chatCopy = act.copy;
            copyBtn.dataset.chatCopyLabel = act.label;
            copyBtn.appendChild(makeSvg(13, 13, ICON_PATHS.copy));
            const labelSpan = document.createElement('span');
            labelSpan.textContent = act.label;
            copyBtn.appendChild(labelSpan);
            actionsWrap.appendChild(copyBtn);
            return;
          }
          if (!isSafeActionHref(act.href)) return;
          const a = document.createElement('a');
          a.className = `chat-action-btn${act.whatsapp ? ' is-whatsapp' : ''}`;
          a.href = act.href;
          a.textContent = act.label;
          if (act.whatsapp || act.href === WHATSAPP_URL || act.href.startsWith(`${WHATSAPP_URL}?text=`)) {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
          }
          if (act.filter) a.dataset.chatFilter = act.filter;
          if (act.service) a.dataset.chatService = act.service;
          actionsWrap.appendChild(a);
        });
        if (actionsWrap.childElementCount) bubble.appendChild(actionsWrap);
      }
    }

    const meta = document.createElement('span');
    meta.className = 'chat-msg-meta';
    meta.textContent = `${isUser ? 'You' : 'Yuevaan AI'} · ${formatTime()}`;

    body.append(bubble, meta);
    wrap.appendChild(body);
    log.appendChild(wrap);
    scrollLogToBottom();
    return wrap;
  };

  const showTyping = () => {
    const wrap = document.createElement('div');
    wrap.className = 'chat-msg is-bot';
    wrap.setAttribute('aria-label', 'Yuevaan AI is typing');
    wrap.appendChild(makeBotAvatar());

    const body = document.createElement('div');
    body.className = 'chat-msg-body';
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble chat-typing';
    for (let i = 0; i < 3; i += 1) {
      bubble.appendChild(document.createElement('span'));
    }
    body.appendChild(bubble);
    wrap.appendChild(body);
    log.appendChild(wrap);
    scrollLogToBottom();
    return wrap;
  };

  const sendUserMessage = async (raw, displayLabel) => {
    const queryText = String(raw || '').trim().slice(0, MAX_INPUT_LENGTH);
    const shownText = String(displayLabel || queryText).trim().slice(0, MAX_INPUT_LENGTH);
    if (!queryText || isBusy) return;

    isBusy = true;
    input.value = '';
    syncSendState();
    clearPromptChips();

    if (recentQuestions[recentQuestions.length - 1] !== queryText) {
      recentQuestions.push(queryText);
      if (recentQuestions.length > 2) recentQuestions.shift();
    }
    waLink.href = buildWhatsAppUrl(recentQuestions);

    appendMessage('user', shownText);

    const typingNode = showTyping();
    await new Promise(resolve => setTimeout(resolve, reduceMotion ? 40 : 280));
    const replyPayload = getLocalReply(queryText);

    typingNode.remove();
    appendMessage('bot', replyPayload);
    if (Array.isArray(replyPayload.followups) && replyPayload.followups.length) {
      appendPromptChips(replyPayload.followups, true);
    }

    isBusy = false;
    syncSendState();
    if (isOpen) input.focus();
  };

  const renderGreeting = () => {
    log.textContent = '';
    recentQuestions.length = 0;
    waLink.href = buildWhatsAppUrl([]);
    updateOfficeStatus();

    appendMessage('bot', KB.greeting || 'Kuzuzangpo! I am the Yuevaan AI Assistant. How can I help you?');
    appendPromptChips(KB.starterChips || [], false);
    hasGreeted = true;
    syncSendState();
  };

  const setOpen = nextOpen => {
    isOpen = Boolean(nextOpen);
    chatRoot.classList.toggle('is-open', isOpen);
    chatFab.setAttribute('aria-expanded', String(isOpen));
    chatFab.setAttribute('aria-label', isOpen ? 'Close Yuevaan AI Assistant' : 'Open Yuevaan AI Assistant');
    panel.setAttribute('aria-hidden', String(!isOpen));

    if (isOpen) {
      updateOfficeStatus();
      if (!hasGreeted) renderGreeting();
      requestAnimationFrame(() => input.focus());
    } else {
      chatFab.focus();
    }
  };

  chatFab.addEventListener('click', e => {
    e.preventDefault();
    setOpen(!isOpen);
  });

  contactBtn.addEventListener('click', () => {
    if (isHomePage) setOpen(false);
  });

  closeBtn.addEventListener('click', () => setOpen(false));
  resetBtn.addEventListener('click', () => {
    renderGreeting();
    input.focus();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen) {
      setOpen(false);
    }
  });

  input.addEventListener('input', syncSendState);

  chatForm.addEventListener('submit', e => {
    e.preventDefault();
    sendUserMessage(input.value);
  });

  const copyTextToClipboard = async value => {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(value);
      return true;
    }
    return false;
  };

  log.addEventListener('click', async e => {
    const quickBtn = e.target.closest('button.chat-quick-btn');
    if (quickBtn && log.contains(quickBtn)) {
      const label = quickBtn.textContent.trim();
      const query = quickBtn.dataset.chatQuery || label;
      sendUserMessage(query, label);
      return;
    }

    const copyBtn = e.target.closest('button.chat-action-btn[data-chat-copy]');
    if (copyBtn && log.contains(copyBtn)) {
      const val = copyBtn.dataset.chatCopy;
      const origLabel = copyBtn.dataset.chatCopyLabel || 'Copy';
      try {
        const ok = await copyTextToClipboard(val);
        if (ok) {
          copyBtn.classList.add('is-copied');
          copyBtn.textContent = '';
          copyBtn.appendChild(makeSvg(13, 13, ICON_PATHS.check));
          const span = document.createElement('span');
          span.textContent = 'Copied';
          copyBtn.appendChild(span);
          setTimeout(() => {
            copyBtn.classList.remove('is-copied');
            copyBtn.textContent = '';
            copyBtn.appendChild(makeSvg(13, 13, ICON_PATHS.copy));
            const resetSpan = document.createElement('span');
            resetSpan.textContent = origLabel;
            copyBtn.appendChild(resetSpan);
          }, 1800);
        }
      } catch {}
      return;
    }

    const link = e.target.closest('a.chat-action-btn');
    if (!link) return;
    const filterKey = link.dataset.chatFilter;
    const serviceVal = link.dataset.chatService;

    if (filterKey && isHomePage) {
      const targetFilterBtn = Array.from(
        document.querySelectorAll('.proj-filter[data-filter]')
      ).find(b => b.dataset.filter === filterKey);
      if (targetFilterBtn) targetFilterBtn.click();
    }
    if (serviceVal && isHomePage) {
      const svcSelect = document.getElementById('f-svc');
      if (svcSelect) svcSelect.value = serviceVal;
    }
    if (link.getAttribute('href')?.startsWith('#')) {
      setOpen(false);
    }
  });
})();
