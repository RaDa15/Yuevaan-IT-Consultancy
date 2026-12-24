/* Yuevaan IT Consultancy — interactions
   1. Mobile navigation toggle, sticky header & theme toggle
   2. Scroll reveal, stats counter & hero network canvas
   3. Client ticker seamless loop
   4. Services motion stage (scroll-triggered start & replay)
   5. Hardened project enquiry form submission
*/

document.documentElement.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 0. Yuevaan logo preloader (smooth percentage progress) ---------- */
(() => {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  if (reduceMotion) {
    preloader.remove();
    return;
  }

  const progressEl = document.getElementById('preloaderProgress');
  const fillEl = document.getElementById('preloaderFill');
  const pctEl = document.getElementById('preloaderPct');

  const startedAt = performance.now();
  const MIN_DISPLAY_MS = 1250;
  const MAX_WAIT_MS = 3000;

  let targetPct = 65;
  let currentPct = 0;
  let pageLoaded = document.readyState === 'complete';
  let dismissed = false;

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (targetPct < 88) targetPct = 88;
    });
  }

  const markLoaded = () => {
    pageLoaded = true;
    targetPct = 100;
  };

  if (pageLoaded) {
    targetPct = 100;
  } else {
    window.addEventListener('load', markLoaded, { once: true });
  }

  // Safety cap so a slow third-party iframe (e.g. Google Maps) never stalls page entry
  setTimeout(markLoaded, MAX_WAIT_MS);

  const dismissPreloader = () => {
    if (dismissed) return;
    dismissed = true;
    preloader.classList.add('is-done');
    preloader.setAttribute('aria-hidden', 'true');
    const removeNode = () => {
      if (preloader.parentNode) preloader.remove();
    };
    preloader.addEventListener('transitionend', removeNode, { once: true });
    setTimeout(removeNode, 1000);
  };

  let lastFrame = startedAt;
  const tick = now => {
    if (dismissed) return;
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;

    // Always cap progression pace by MIN_DISPLAY_MS and keep progress strictly monotonic
    const timeCap = Math.min(100, ((now - startedAt) / MIN_DISPLAY_MS) * 100);
    const goal = Math.max(currentPct, Math.min(targetPct, timeCap));
    currentPct += (goal - currentPct) * Math.min(1, dt * 7.5);
    if (goal >= 100 && 100 - currentPct < 0.45) currentPct = 100;

    const shown = Math.min(100, Math.round(currentPct));
    if (fillEl) fillEl.style.transform = `scaleX(${(currentPct / 100).toFixed(4)})`;
    if (pctEl) pctEl.textContent = `${shown}%`;
    if (progressEl) progressEl.setAttribute('aria-valuenow', String(shown));

    if (currentPct >= 100) {
      setTimeout(dismissPreloader, 220);
      return;
    }
    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
})();

/* ---------- 1. mobile nav, sticky header & theme toggle ---------- */
const btn = document.getElementById('menuBtn');
const nav = document.getElementById('nav');
const topbar = document.querySelector('.topbar');
const themeToggle = document.getElementById('themeToggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');

const syncThemeControls = () => {
  const isDark = document.documentElement.dataset.theme !== 'light';
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute(
      'aria-label',
      isDark ? 'Switch to light theme' : 'Switch to dark theme'
    );
  }
  if (themeMeta) {
    themeMeta.setAttribute('content', isDark ? '#061829' : '#F7F6F2');
  }
};
syncThemeControls();

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const root = document.documentElement;
    const nextTheme = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = nextTheme;
    try {
      localStorage.setItem('yv-theme', nextTheme);
    } catch (e) {}
    syncThemeControls();
    window.dispatchEvent(new Event('themechange'));
  });
}

if (btn && nav) {
  const setMenuState = open => {
    nav.classList.toggle('open', open);
    if (topbar) topbar.classList.toggle('is-menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  };

  btn.addEventListener('click', () => {
    setMenuState(!nav.classList.contains('open'));
  });

  nav.addEventListener('click', e => {
    if (e.target.tagName === 'A') {
      setMenuState(false);
    }
  });
}

if (topbar) {
  const syncTopbar = () => {
    topbar.classList.toggle('is-scrolled', window.scrollY > 16);
  };
  syncTopbar();
  window.addEventListener('scroll', syncTopbar, { passive: true });
}

document.querySelectorAll('a.brand[href="#top"], a.foot-brand[href="#top"]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    if (nav && nav.classList.contains('open')) {
      nav.classList.remove('open');
      if (topbar) topbar.classList.remove('is-menu-open');
      if (btn) {
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', 'Open navigation menu');
      }
    }
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    if (window.location.hash) {
      try {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch {}
    }
  });
});

if (nav) {
  const allNavLinks = Array.from(nav.querySelectorAll('a'));
  const navIndicator = document.createElement('span');
  navIndicator.className = 'nav-indicator';
  navIndicator.setAttribute('aria-hidden', 'true');
  nav.appendChild(navIndicator);
  nav.classList.add('has-glider');

  let hoveredNavLink = null;
  const getActiveNavLink = () => nav.querySelector('a.active');

  const syncNavIndicator = (targetLink, animate = true) => {
    const isMobileNav = window.innerWidth <= 960;
    if (!targetLink || isMobileNav) {
      nav.classList.remove('has-indicator');
      return;
    }

    const wasVisible = nav.classList.contains('has-indicator');
    const shouldSlide = animate && wasVisible && !reduceMotion;

    if (!shouldSlide) {
      nav.classList.remove('is-animated');
    } else {
      nav.classList.add('is-animated');
    }

    navIndicator.style.setProperty('--nav-x', `${targetLink.offsetLeft}px`);
    navIndicator.style.setProperty('--nav-w', `${targetLink.offsetWidth}px`);

    if (!shouldSlide) {
      void navIndicator.offsetWidth;
      if (!reduceMotion) nav.classList.add('is-animated');
    }

    nav.classList.add('has-indicator');
  };

  allNavLinks.forEach(link => {
    link.addEventListener('mouseenter', () => {
      hoveredNavLink = link;
      syncNavIndicator(link, true);
    });
    link.addEventListener('focus', () => {
      hoveredNavLink = link;
      syncNavIndicator(link, true);
    });
    link.addEventListener('click', () => {
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#')) {
        allNavLinks.forEach(item => item.classList.toggle('active', item === link));
        syncNavIndicator(link, true);
      }
    });
  });

  nav.addEventListener('mouseleave', () => {
    hoveredNavLink = null;
    syncNavIndicator(getActiveNavLink(), true);
  });

  nav.addEventListener('focusout', e => {
    if (!nav.contains(e.relatedTarget)) {
      hoveredNavLink = null;
      syncNavIndicator(getActiveNavLink(), true);
    }
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => syncNavIndicator(hoveredNavLink || getActiveNavLink(), false));
  }
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => syncNavIndicator(hoveredNavLink || getActiveNavLink(), false)).observe(nav);
  } else {
    window.addEventListener('resize', () => syncNavIndicator(hoveredNavLink || getActiveNavLink(), false), { passive: true });
  }

  const navLinks = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const sectionPairs = navLinks
    .map(link => {
      const href = link.getAttribute('href');
      const sec = href && href.length > 1 ? document.getElementById(href.slice(1)) : null;
      return sec ? { link, sec } : null;
    })
    .filter(Boolean);

  if (sectionPairs.length) {
    let navSpyRaf = 0;

    const syncActiveSection = () => {
      navSpyRaf = 0;
      const refY = Math.min(window.innerHeight * 0.35, 280);
      let activeLink = null;

      for (const { link, sec } of sectionPairs) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= refY && rect.bottom > refY) {
          activeLink = link;
          break;
        }
      }

      // If scrolled to the very bottom of the page, highlight the last section
      if (!activeLink && window.scrollY > 120) {
        const atBottom =
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
        if (atBottom) {
          activeLink = sectionPairs[sectionPairs.length - 1].link;
        }
      }

      navLinks.forEach(link => {
        link.classList.toggle('active', link === activeLink);
      });

      if (!hoveredNavLink) {
        syncNavIndicator(activeLink, true);
      }
    };

    const scheduleSectionSync = () => {
      if (!navSpyRaf) {
        navSpyRaf = requestAnimationFrame(syncActiveSection);
      }
    };

    window.addEventListener('scroll', scheduleSectionSync, { passive: true });
    window.addEventListener('resize', scheduleSectionSync, { passive: true });
    syncActiveSection();
  }
}

/* ---------- 2. scroll reveal & stats counting ---------- */
const revealEls = document.querySelectorAll('.reveal');
const countEls = document.querySelectorAll('[data-count]');

function animateCount(el) {
  if (el.dataset.counted === 'true') return;
  el.dataset.counted = 'true';

  const rawCount = String(el.dataset.count || '');
  const target = parseFloat(rawCount);
  if (!Number.isFinite(target)) return;

  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  const decimals = Math.min(20, Math.max(0, (rawCount.split('.')[1] || '').length));
  const duration = 1800;

  if (reduceMotion) {
    el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
    return;
  }

  let startTime = null;
  el.textContent = `${prefix}${(0).toFixed(decimals)}${suffix}`;

  const step = timestamp => {
    if (!startTime) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Smooth quartic ease-out
    const eased = 1 - Math.pow(1 - progress, 4);
    const current = target * eased;

    el.textContent = `${prefix}${current.toFixed(decimals)}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
    }
  };

  requestAnimationFrame(step);
}

function initRevealAndCounters() {
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('in'));
    countEls.forEach(el => animateCount(el));
    return;
  }

  const io = new IntersectionObserver(entries => {
    let batchIndex = 0;

    entries.forEach(en => {
      if (!en.isIntersecting) return;

      const el = en.target;
      const customDelay = el.dataset.delay;
      let delayMs = 0;

      if (customDelay !== undefined) {
        delayMs = parseInt(customDelay, 10) || 0;
      } else {
        delayMs = Math.min(batchIndex * 85, 425);
        batchIndex += 1;
      }

      el.style.setProperty('--reveal-delay', `${delayMs}ms`);
      el.classList.add('in');

      // Trigger any stats counter inside or on this revealed element
      const counters = el.matches('[data-count]')
        ? [el]
        : Array.from(el.querySelectorAll('[data-count]'));
      counters.forEach(counter => {
        setTimeout(() => animateCount(counter), delayMs);
      });

      io.unobserve(el);
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -44px 0px'
  });

  revealEls.forEach(el => io.observe(el));

  // Observe any standalone [data-count] not wrapped inside .reveal
  const countIo = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      animateCount(en.target);
      countIo.unobserve(en.target);
    });
  }, { threshold: 0.2 });

  countEls.forEach(el => {
    if (!el.closest('.reveal')) {
      countIo.observe(el);
    }
  });
}

/* ---------- 4. services motion stage (scroll-triggered start & replay) ---------- */
const servicesStage = document.getElementById('servicesStage');
const servicesReplay = document.getElementById('servicesReplay');

let initServicesMotion = () => {};

if (servicesStage) {
  const animMedia = document.getElementById('servicesAnim');

  if (reduceMotion) {
    if (servicesReplay) servicesReplay.hidden = true;
    if (animMedia && animMedia.tagName === 'VIDEO') {
      animMedia.pause();
    }
  } else if (animMedia && animMedia.tagName === 'VIDEO') {
    const playFromStart = () => {
      try {
        animMedia.currentTime = 0;
      } catch {}
      const playPromise = animMedia.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    };

    let observerStarted = false;
    initServicesMotion = () => {
      if (observerStarted) return;
      observerStarted = true;

      if ('IntersectionObserver' in window) {
        const stageObserver = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              const playPromise = animMedia.play();
              if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(() => {});
              }
            } else {
              animMedia.pause();
            }
          });
        }, { threshold: 0.22 });

        stageObserver.observe(servicesStage);
      } else {
        playFromStart();
      }
    };

    if (servicesReplay) {
      servicesReplay.addEventListener('click', () => {
        servicesReplay.classList.remove('is-spinning');
        // Force reflow so rapid clicks re-trigger the icon spin cleanly
        void servicesReplay.offsetWidth;
        servicesReplay.classList.add('is-spinning');
        playFromStart();
      });
    }
  }
}

initRevealAndCounters();
initServicesMotion();

/* ---------- 2b. hero background engine (Bhutan 20-Dzongkhag Network Map + Tech Particles) ---------- */
(() => {
  const canvas = document.querySelector('.hero-particles');
  if (!canvas) return;
  const hero = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const CONFIG = {
    map: {
      enabled: true,
      maxWidth: 0.62,
      minWidth: 0.42,
      maxHeight: 0.8,
      pinWeight: 16,
      textGap: 10,
      textFade: 14,
      dotAlpha: [0.2, 0.42],
      dotRadius: [1.2, 2.1],
      borderAlpha: 0.42,
      dropout: 0.1,
      jitter: 0.18,
      curve: 0.32,
      introDuration: 2.6,
      parallax: 0.2,
      twinkles: 28,
      packetEvery: [0.3, 0.65]
    },
    particles: {
      enabled: true,
      density: 1 / 52000,
      min: 10,
      max: 30,
      speed: 1,
      linkDistance: 160,
      accentRatio: 0.12,
      nodeShare: 0.2,
      iconShare: 0.45,
      maxBrand: 2,
      themes: {
        code: 1.0,
        languages: 0.75,
        cloud: 1.0,
        systems: 1.1,
        security: 0.85,
        mobile: 0.85,
        ai: 1.1,
        brand: 0.4
      }
    },
    parallax: 28,
    textClear: 0.88
  };

  const MAP = {
    aspect: 1.9231,
    border: [1.0000,0.6231,0.9992,0.6332,0.9935,0.6370,0.9789,0.6358,0.9859,0.6613,0.9814,0.6834,0.9722,0.7000,0.9761,0.7651,0.9865,0.7760,0.9999,0.8233,0.9994,0.8680,0.9925,0.8933,0.9819,0.9036,0.9586,0.8988,0.9454,0.8743,0.9241,0.8618,0.9114,0.8950,0.8719,0.9305,0.8521,0.9233,0.8140,0.9418,0.7885,0.9130,0.7805,0.9356,0.7699,0.9459,0.7581,0.9459,0.7359,0.9272,0.6980,0.9231,0.6839,0.9459,0.6620,0.9423,0.5825,0.9563,0.5700,0.9466,0.5621,0.9498,0.5574,0.9397,0.5326,0.9257,0.4954,0.8704,0.4821,0.8695,0.4614,0.9026,0.4375,0.9029,0.4306,0.9166,0.4299,0.9498,0.4254,0.9565,0.3859,0.9805,0.3420,0.9846,0.3326,0.9786,0.3305,0.9986,0.3160,0.9923,0.3040,0.9995,0.2973,0.9822,0.2819,0.9772,0.2600,0.9880,0.2562,0.9769,0.2632,0.9639,0.2635,0.9476,0.2394,0.9286,0.2126,0.9334,0.2052,0.9130,0.1901,0.9075,0.1874,0.8978,0.1685,0.9053,0.1519,0.9267,0.1146,0.9296,0.1046,0.9103,0.1005,0.8760,0.0887,0.8716,0.0872,0.8591,0.0800,0.8505,0.0700,0.8611,0.0606,0.8526,0.0594,0.8281,0.0534,0.8166,0.0413,0.8409,0.0367,0.8409,0.0352,0.7399,0.0003,0.7115,0.0046,0.6897,0.0112,0.6832,0.0168,0.6438,0.0445,0.6279,0.0526,0.5897,0.0592,0.5899,0.0660,0.6034,0.0734,0.5950,0.0641,0.5464,0.0712,0.5106,0.0686,0.4897,0.0726,0.4704,0.0834,0.4526,0.0848,0.4284,0.0966,0.4127,0.1113,0.4062,0.1146,0.3858,0.1394,0.3334,0.1383,0.3192,0.1447,0.2899,0.1626,0.2550,0.1734,0.2526,0.1885,0.2317,0.2074,0.1757,0.2107,0.1361,0.2248,0.1014,0.2334,0.1022,0.2546,0.0512,0.2994,0.0373,0.3105,0.0014,0.3241,0.0151,0.3312,0.0130,0.3425,0.0409,0.3635,0.0361,0.3825,0.0678,0.3940,0.0577,0.4051,0.0680,0.4061,0.0349,0.4174,0.0358,0.4265,0.0452,0.4306,0.0603,0.4440,0.0688,0.4579,0.0579,0.4627,0.0755,0.4793,0.0976,0.4828,0.1178,0.4959,0.1156,0.5100,0.1269,0.5215,0.1168,0.5460,0.1418,0.5741,0.1118,0.6025,0.1293,0.6119,0.1156,0.6400,0.1418,0.6455,0.1322,0.6600,0.1572,0.6661,0.1464,0.6739,0.1464,0.6860,0.1611,0.7260,0.1688,0.7494,0.1450,0.7588,0.1207,0.7692,0.1207,0.7708,0.1293,0.8045,0.1567,0.8134,0.1781,0.8135,0.1971,0.8293,0.2130,0.8327,0.2255,0.8434,0.2171,0.8534,0.2320,0.8505,0.2548,0.8386,0.2555,0.8347,0.2663,0.8385,0.2793,0.8460,0.2736,0.8545,0.2837,0.8598,0.3154,0.8540,0.3577,0.8366,0.3897,0.8417,0.4154,0.8367,0.4298,0.8606,0.4906,0.8735,0.4784,0.8808,0.4986,0.8980,0.5034,0.9200,0.4923,0.9481,0.5075,0.9692,0.4976,0.9708,0.5178,0.9818,0.5500,0.9786,0.5719,0.9875,0.6048],
    rows: [
      '0000000000000000000110000000000000000000000000000000000000000000',
      '0000000000000000011111110010000000000000000000000000000000000000',
      '0000000000000000111111111111110000000000000000000000000000000000',
      '0000000000000011111111111111111000000000000000000000000000000000',
      '0000000000000111111111111111111111111111110000001100000000000000',
      '0000000000000111111111111111111111111111111111011111000000000000',
      '0000000000000111111111111111111111111111111111111111000000000000',
      '0000000000001111111111111111111111111111111111111111111000000000',
      '0000000000111111111111111111111111111111111111111111110000000000',
      '0000000001111111111111111111111111111111111111111111111000000000',
      '0000000001111111111111111111111111111111111111111111111000000000',
      '0000000011111111111111111111111111111111111111111111111000000000',
      '0000000011111111111111111111111111111111111111111111110000000000',
      '0000000111111111111111111111111111111111111111111111110000000000',
      '0000011111111111111111111111111111111111111111111111110000000000',
      '0000011111111111111111111111111111111111111111111111111000000000',
      '0000111111111111111111111111111111111111111111111111111110110100',
      '0000111111111111111111111111111111111111111111111111111111111110',
      '0000111111111111111111111111111111111111111111111111111111111110',
      '0001011111111111111111111111111111111111111111111111111111111110',
      '0001111111111111111111111111111111111111111111111111111111111111',
      '0111111111111111111111111111111111111111111111111111111111111110',
      '0111111111111111111111111111111111111111111111111111111111111110',
      '1111111111111111111111111111111111111111111111111111111111111100',
      '0011111111111111111111111111111111111111111111111111111111111100',
      '0011111111111111111111111111111111111111111111111111111111111110',
      '0011111111111111111111111111111111111111111111111111111111111111',
      '0010111111111111111111111111111111111111111111111111111111111111',
      '0000001111111111111111111111111111111111111111111111111111101111',
      '0000000111111111111111111111110001111111111111111111111111000111',
      '0000000111000111111111111111000000111111111111111101111110000000',
      '0000000000000000011111111111000000000100000000000000000000000000',
      '0000000000000000101110100000000000000000000000000000000000000000'
    ],
    pins: [
      ['Thimphu', 0.248, 0.4692, true],
      ['Paro', 0.182, 0.4538],
      ['Haa', 0.12, 0.6231],
      ['Samtse', 0.092, 0.8077],
      ['Chhukha', 0.232, 0.7923],
      ['Punakha', 0.328, 0.3769],
      ['Wangdue Phodrang', 0.398, 0.5231],
      ['Gasa', 0.344, 0.1654],
      ['Dagana', 0.332, 0.8154],
      ['Tsirang', 0.412, 0.7923],
      ['Sarpang', 0.504, 0.8154],
      ['Zhemgang', 0.624, 0.7462],
      ['Trongsa', 0.52, 0.5538],
      ['Bumthang', 0.592, 0.3538],
      ['Mongar', 0.736, 0.6385],
      ['Lhuentse', 0.71, 0.3077],
      ['Trashiyangtse', 0.814, 0.3231],
      ['Trashigang', 0.892, 0.6],
      ['Pemagatshel', 0.754, 0.8462],
      ['Samdrup Jongkhar', 0.916, 0.8154]
    ],
    links: [
      ['Thimphu','Paro'], ['Paro','Haa'], ['Thimphu','Chhukha'], ['Chhukha','Samtse'],
      ['Thimphu','Punakha'], ['Punakha','Gasa'], ['Punakha','Wangdue Phodrang'], ['Wangdue Phodrang','Dagana'],
      ['Dagana','Tsirang'], ['Tsirang','Sarpang'], ['Wangdue Phodrang','Trongsa'], ['Trongsa','Bumthang'],
      ['Trongsa','Zhemgang'], ['Zhemgang','Sarpang'], ['Bumthang','Mongar'], ['Mongar','Lhuentse'],
      ['Mongar','Trashigang'], ['Trashigang','Trashiyangtse'], ['Trashigang','Pemagatshel'],
      ['Pemagatshel','Samdrup Jongkhar'], ['Thimphu','Trashigang'], ['Thimphu','Sarpang']
    ]
  };

  // Curated Yuevaan domain vocabulary (software, registries, LIMS, AWS cloud, security, mobile, AI)
  const THEMES = {
    code: {
      words: ['</>','{ }','=>','( )','[ ]','&&','::','//','fn()','async','await','import','const','git push','200 OK','JSON','REST API','GraphQL','PostgreSQL'],
      icons: ['terminal','branch']
    },
    languages: {
      chips: ['.py','.js','.ts','.go','.sql','.java','.php','.dart','.rs','.sh','.tsx','.yml']
    },
    cloud: {
      words: ['AWS','k8s','docker','CI/CD','deploy','S3','EC2','RDS','terraform','serverless','microservices','99.98% uptime'],
      icons: ['cloud','database','server']
    },
    systems: {
      words: ['ERP','LIMS','Registry','ePayment','Single Window','Civil Registry','Portal','CRM','HRMS','Data Warehouse','G2C Services'],
      icons: ['blocks','database','gear']
    },
    security: {
      words: ['Zero Trust','TLS 1.3','OAuth 2.0','RBAC','ISO 27001','Audit Log','SHA-256','Encrypted','WAF','SSO'],
      icons: ['shield','lock','link']
    },
    mobile: {
      words: ['iOS · Android','Flutter','Offline-first','Biometric Auth','Push Sync','QR Verify','mGov'],
      icons: ['cube','hex','sparkle']
    },
    ai: {
      words: ['AI','ML','LLM','RAG','Document OCR','Analytics','Forecasting','Vector Search','Inference','Embeddings'],
      icons: ['chip','sparkle','brain','neural']
    },
    brand: {
      words: ['Yuevaan IT Consultancy','yuevaan.build()','Thimphu · Bhutan','yuevaanconsultancy.bt','Yuevaan IT Consultancy']
    }
  };

  const fx = document.createElement('canvas'), g = fx.getContext('2d');
  const mapCanvas = document.createElement('canvas'), m = mapCanvas.getContext('2d');
  const mask = document.createElement('canvas'), k = mask.getContext('2d');
  const lineMask = document.createElement('canvas'), lk = lineMask.getContext('2d');
  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ZONES = '.hero h1, .hero-lede, .hero-cta, .hero-stat';

  let INK = '196,218,240', BLUE = '79,174,247', SIGNAL = '44,203,123', SURFACE = '8,24,41', DOT = 0.8;
  function readTheme() {
    const cs = getComputedStyle(document.documentElement);
    const v = (name, fb) => cs.getPropertyValue(name).trim() || fb;
    INK = v('--fx-ink', INK);
    BLUE = v('--fx-accent', BLUE);
    SIGNAL = v('--fx-signal', BLUE);
    SURFACE = v('--fx-surface', SURFACE);
    DOT = parseFloat(v('--fx-dot', '0.8')) || 0.8;
  }
  readTheme();

  const MONO = '"IBM Plex Mono", ui-monospace, monospace';
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[(Math.random() * arr.length) | 0];
  const clamp01 = x => Math.min(1, Math.max(0, x));
  const smooth = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
  const easeOutCubic = x => 1 - Math.pow(1 - x, 3);
  const easeOutBack = x => { const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const easeInOut = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  function seeded(a) {
    return () => {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  const circ = (p, x, y, r) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); return p; };
  const ICONS = {
    terminal: new Path2D('M3 5h18v14H3zM7 10l3 2-3 2M12.5 14.5h4.5'),
    branch:   new Path2D('M6 4v10M6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 8c0 5-12 4-12 8'),
    cloud:    new Path2D('M7 18h10.5a4 4 0 0 0 .4-7.98A6 6 0 0 0 6.3 9.2 4.4 4.4 0 0 0 7 18z'),
    database: new Path2D('M4 6c0-1.66 3.58-3 8-3s8 1.34 8 3-3.58 3-8 3-8-1.34-8-3zM4 6v12c0 1.66 3.58 3 8 3s8-1.34 8-3V6M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3'),
    server:   new Path2D('M4 4h16v6H4zM4 14h16v6H4zM7.5 7h.01M7.5 17h.01M11 7h5M11 17h5'),
    chip:     new Path2D('M7 7h10v10H7zM10 10h4v4h-4zM9.5 3v4M14.5 3v4M9.5 17v4M14.5 17v4M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4'),
    sparkle:  new Path2D('M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z'),
    brain:    new Path2D('M12 5v14M12 5a3 3 0 0 0-5.2 1.1A3 3 0 0 0 4.5 10a3 3 0 0 0 .5 4.6A3 3 0 0 0 7.5 19a3 3 0 0 0 4.5 0M12 5a3 3 0 0 1 5.2 1.1A3 3 0 0 1 19.5 10a3 3 0 0 1-.5 4.6A3 3 0 0 1 16.5 19a3 3 0 0 1-4.5 0M8.5 10.5c1 0 2 .7 2 2M15.5 10.5c-1 0-2 .7-2 2M7.5 15h2.5M16.5 15H14'),
    neural:   (() => {
      const p = new Path2D(), layers = [[4, [7, 17]], [12, [4, 12, 20]], [20, [9, 15]]], r = 1.7;
      for (let i = 0; i < layers.length - 1; i++)
        for (const y1 of layers[i][1]) for (const y2 of layers[i + 1][1]) { p.moveTo(layers[i][0] + r, y1); p.lineTo(layers[i + 1][0] - r, y2); }
      for (const [x, ys] of layers) for (const y of ys) circ(p, x, y, r);
      return p;
    })(),
    gear:     (() => {
      const p = new Path2D();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.moveTo(12 + Math.cos(a) * 6.5, 12 + Math.sin(a) * 6.5); p.lineTo(12 + Math.cos(a) * 9, 12 + Math.sin(a) * 9); }
      circ(p, 12, 12, 6.5); circ(p, 12, 12, 2.5);
      return p;
    })(),
    blocks:   new Path2D('M1 9h6v6H1zM9 9h6v6H9zM17 9h6v6h-6zM7 12h2M15 12h2'),
    link:     new Path2D('M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1'),
    cube:     new Path2D('M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9'),
    hex:      (() => { const p = new Path2D('M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5zM12 9.5V2.5M14.2 13.2l6 3.5M9.8 13.2l-6 3.5'); circ(p, 12, 12, 2.5); return p; })(),
    shield:   new Path2D('M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6zM9 12l2 2 4-4'),
    lock:     new Path2D('M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 14.5v2.5')
  };

  let W = 0, H = 0, dpr = 1;
  let mouse = { x: 0, y: 0, tx: 0, ty: 0, px: -1e4, py: -1e4 };
  let running = false, visible = true, last = 0, rafId = 0, now = 0;
  let mapStart = null;

  const DOTS = [];
  (() => {
    const r = seeded(2017), R = MAP.rows.length, C = MAP.rows[0].length, j0 = CONFIG.map.jitter;
    MAP.rows.forEach((row, j) => {
      for (let i = 0; i < C; i++) {
        const a = r(), b = r(), c = r(), d = r(), e = r();
        if (row[i] !== '1' || a < CONFIG.map.dropout) continue;
        DOTS.push({ u: (i + .5 + (b - .5) * 2 * j0) / C, v: (j + .5 + (c - .5) * 2 * j0) / R, s: d, a: e });
      }
    });
  })();

  const pins = MAP.pins.map(([name, u, v, hub], i) => ({ name, u, v, hub: !!hub, x: 0, y: 0, delay: 0, phase: (i * .37) % 1 }));
  const pinByName = Object.fromEntries(pins.map(p => [p.name, p]));
  const links = MAP.links.map(([a, b]) => ({ a: pinByName[a], b: pinByName[b], cx: 0, cy: 0, delay: 0, long: false }));
  const hub = pins.find(p => p.hub) || pins[0];
  let MB = { x: 0, y: 0, w: 0, h: 0, s: 1 }, maxDist = 1;
  let mapPackets = [], nextMapPacket = 0, twinkles = [];
  let lines = [], visibleDots = [];

  const metricCtx = document.createElement('canvas').getContext('2d');
  const metricCache = new Map();
  function glyphMetrics(cs) {
    const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    if (!metricCache.has(font)) {
      metricCtx.font = font;
      const box = metricCtx.measureText('Hg'), ink = metricCtx.measureText('ÁHbdfhklgjpqy');
      metricCache.set(font, {
        asc: box.fontBoundingBoxAscent,
        desc: box.fontBoundingBoxDescent,
        top: ink.actualBoundingBoxAscent,
        bottom: ink.actualBoundingBoxDescent
      });
    }
    return metricCache.get(font);
  }

  // Compensate for html.js .reveal:not(.in) translate3d(0, 28px, 0) so text masks align with resting layout
  const revealOffsetY = el => {
    const rev = el.closest?.('.reveal');
    return rev && !rev.classList.contains('in') && !reduceMotionQuery.matches ? 28 : 0;
  };

  function measureLines() {
    const h = hero.getBoundingClientRect(), out = [];
    const add = (l, t, r, b) => {
      if (r - l > 1 && b - t > 1) out.push({ l: l - h.left, t: t - h.top, r: r - h.left, b: b - h.top });
    };
    const range = document.createRange();
    hero.querySelectorAll('.hero h1, .hero-lede, .hero-stat').forEach(el => {
      const dy = revealOffsetY(el);
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.textContent.trim()) continue;
        const cs = getComputedStyle(n.parentElement), m = glyphMetrics(cs);
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) {
          if (!m.asc || !m.top) { add(r.left, r.top - dy, r.right, r.bottom - dy); continue; }
          const base = r.top - dy + (r.height - (m.asc + m.desc)) / 2 + m.asc;
          add(r.left, base - m.top, r.right, base + m.bottom);
        }
      }
    });
    hero.querySelectorAll('.hero-cta .btn').forEach(el => {
      const dy = revealOffsetY(el);
      const r = el.getBoundingClientRect();
      add(r.left, r.top - dy, r.right, Math.max(r.bottom - dy, r.top - dy + 2));
    });
    lines = out;
  }

  function distToText(x, y) {
    let d = Infinity;
    for (const z of lines) {
      const dx = Math.max(z.l - x, 0, x - z.r), dy = Math.max(z.t - y, 0, y - z.b), dd = dx * dx + dy * dy;
      if (dd < d) d = dd;
    }
    return Math.sqrt(d);
  }

  function layoutMap() {
    measureLines();
    const narrow = W < 700, CM = CONFIG.map;
    const maxWf = narrow ? 1.25 : CM.maxWidth, minWf = narrow ? .8 : CM.minWidth;

    // Anchor the Bhutan map's visual center directly on the hero headline + lede block
    // ("We build the systems / Bhutan runs on." + "Registries, laboratory systems...")
    const heroRect = hero.getBoundingClientRect();
    const h1El = hero.querySelector('h1');
    const ledeEl = hero.querySelector('.hero-lede');
    let anchorY = H * 0.42;
    if (h1El && ledeEl) {
      const r1 = h1El.getBoundingClientRect(), dy1 = revealOffsetY(h1El);
      const r2 = ledeEl.getBoundingClientRect(), dy2 = revealOffsetY(ledeEl);
      const topY = r1.top - dy1 - heroRect.top;
      const bottomY = r2.bottom - dy2 - heroRect.top;
      if (bottomY > topY) anchorY = (topY + bottomY) / 2;
    } else if (h1El) {
      const r1 = h1El.getBoundingClientRect(), dy1 = revealOffsetY(h1El);
      anchorY = (r1.top + r1.bottom) / 2 - dy1 - heroRect.top;
    }
    const anchorX = W * 0.5;
    const mapCenterU = 0.498;
    const mapCenterV = 0.5511;
    const edgePad = 8;
    const maxAllowedMh = Math.max(
      160,
      Math.min(
        H * CM.maxHeight,
        (anchorY - edgePad) / mapCenterV,
        (H - edgePad - anchorY) / (1 - mapCenterV)
      )
    );

    const evaluate = (mw, mh, s, dyPx) => {
      const x0 = anchorX - mapCenterU * mw;
      const y0 = anchorY + dyPx - mapCenterV * mh;
      const need = 11 * s + CM.textGap, needMini = 3 * s + CM.textGap;
      let cost = 0;
      for (const p of pins) {
        const px = x0 + p.u * mw, py = y0 + p.v * mh;
        const d = (px < 12 || px > W - 12 || py < 12 || py > H - 12) ? 0 : distToText(px, py);
        if (p.hub) {
          if (d < needMini) cost += 3;
          else if (d < need) cost += 1.2;
        } else if (d < needMini) {
          cost += 1;
        } else if (d < need) {
          cost += .35;
        }
      }
      const score = cost * CM.pinWeight - mw + Math.abs(dyPx) * 2.5;
      return { score, x0, y0, mw, mh, s, need, needMini, dyPx };
    };

    let best = null;
    for (let wf = maxWf; wf >= minWf - 1e-6; wf -= .025) {
      let mw = W * wf, mh = mw / MAP.aspect;
      if (mh > maxAllowedMh) { mh = maxAllowedMh; mw = mh * MAP.aspect; }
      const s = Math.min(1.15, Math.max(.55, mw / 1330));
      for (let dyPx = -8; dyPx <= 8.01; dyPx += 4) {
        const r = evaluate(mw, mh, s, dyPx);
        if (!best || r.score < best.score) best = r;
      }
    }
    if (!best) {
      let mw = W * minWf, mh = mw / MAP.aspect;
      if (mh > maxAllowedMh) { mh = maxAllowedMh; mw = mh * MAP.aspect; }
      const s = Math.min(1.15, Math.max(.55, mw / 1330));
      best = evaluate(mw, mh, s, 0);
    }
    MB = { x: best.x0, y: best.y0, w: best.mw, h: best.mh, s: best.s };
    for (const p of pins) {
      p.x = MB.x + p.u * MB.w; p.y = MB.y + p.v * MB.h;
      const d = distToText(p.x, p.y);
      p.hidden = d < best.needMini;
      p.mini = !p.hidden && d < best.need;
    }
    maxDist = Math.max(...[[MB.x, MB.y], [MB.x + MB.w, MB.y], [MB.x, MB.y + MB.h], [MB.x + MB.w, MB.y + MB.h]]
      .map(([x, y]) => Math.hypot(x - hub.x, y - hub.y)));
    const D = CONFIG.map.introDuration;
    for (const p of pins) p.delay = Math.hypot(p.x - hub.x, p.y - hub.y) / maxDist * D * .9;
    for (const L of links) {
      const dx = L.b.x - L.a.x, dy = L.b.y - L.a.y, len = Math.hypot(dx, dy) || 1;
      let nx = -dy / len, ny = dx / len;
      if (ny > 0 || (Math.abs(ny) < .05 && nx > 0)) { nx = -nx; ny = -ny; }
      const bend = len * CONFIG.map.curve;
      L.cx = (L.a.x + L.b.x) / 2 + nx * bend;
      L.cy = (L.a.y + L.b.y) / 2 + ny * bend;
      L.long = len > MB.w * .3;
      L.delay = L.a.delay + .25;
    }
  }

  function bakeMap() {
    m.setTransform(1, 0, 0, 1, 0, 0);
    m.clearRect(0, 0, mapCanvas.width, mapCanvas.height);
    if (!CONFIG.map.enabled) return;
    m.setTransform(dpr, 0, 0, dpr, 0, 0);
    const [a0, a1] = CONFIG.map.dotAlpha, [r0, r1] = CONFIG.map.dotRadius;
    const gapPx = CONFIG.map.textGap, fadePx = CONFIG.map.textFade;
    const keep = (x, y) => smooth(gapPx, gapPx + fadePx, distToText(x, y));
    visibleDots = [];
    twinkles = [];
    for (const d of DOTS) {
      const x = MB.x + d.u * MB.w, y = MB.y + d.v * MB.h, f = keep(x, y);
      if (f <= .01) continue;
      const r = (r0 + (r1 - r0) * d.s) * MB.s;
      m.fillStyle = `rgba(${INK},${((a0 + (a1 - a0) * d.a) * f * DOT).toFixed(3)})`;
      m.beginPath(); m.arc(x, y, r, 0, TAU); m.fill();
      if (f > .9) visibleDots.push({ x, y, r });
    }
    const B = MAP.border, gap = 6.5 * MB.s;
    m.fillStyle = `rgba(${INK},${CONFIG.map.borderAlpha * DOT})`;
    let carry = 0;
    for (let i = 0; i < B.length; i += 2) {
      const ax = MB.x + B[i] * MB.w, ay = MB.y + B[i + 1] * MB.h;
      const j = (i + 2) % B.length, bx = MB.x + B[j] * MB.w, by = MB.y + B[j + 1] * MB.h;
      const len = Math.hypot(bx - ax, by - ay);
      for (let d = carry; d < len; d += gap) {
        const x = ax + (bx - ax) * d / len, y = ay + (by - ay) * d / len, f = keep(x, y);
        if (f <= .01) continue;
        m.globalAlpha = f;
        m.beginPath(); m.arc(x, y, 1.15 * MB.s, 0, TAU); m.fill();
      }
      carry = (carry - len) % gap; if (carry < 0) carry += gap;
    }
    m.globalAlpha = 1;
  }

  const quadPoint = (L, t, ox, oy) => {
    const u = 1 - t;
    return [u * u * L.a.x + 2 * u * t * L.cx + t * t * L.b.x + ox, u * u * L.a.y + 2 * u * t * L.cy + t * t * L.b.y + oy];
  };

  let dtLast = 0;
  function drawMap(c, t, staticFrame, ox, oy) {
    const T = staticFrame ? 1e9 : t - mapStart;
    const intro = staticFrame ? 1 : clamp01(T / CONFIG.map.introDuration);
    const s = MB.s;

    if (intro < 1) {
      const R = easeOutCubic(intro) * maxDist;
      c.strokeStyle = `rgba(${BLUE},${.32 * (1 - intro)})`;
      c.lineWidth = 1.5;
      c.beginPath(); c.arc(hub.x + ox, hub.y + oy, R, 0, TAU); c.stroke();
      c.strokeStyle = `rgba(${BLUE},${.14 * (1 - intro)})`;
      c.beginPath(); c.arc(hub.x + ox, hub.y + oy, R * .82, 0, TAU); c.stroke();
    }

    if (intro >= 1 && !staticFrame && visibleDots.length) {
      while (twinkles.length < CONFIG.map.twinkles) twinkles.push({ d: pick(visibleDots), start: t + rand(0, 3), dur: rand(1.6, 3.2) });
      for (let i = 0; i < twinkles.length; i++) {
        const w = twinkles[i], ph = (t - w.start) / w.dur;
        if (ph < 0) continue;
        if (ph >= 1 || !w.d) { twinkles[i] = { d: pick(visibleDots), start: t + rand(0, 1.5), dur: rand(1.6, 3.2) }; continue; }
        const a = Math.sin(Math.PI * ph);
        c.fillStyle = `rgba(${BLUE},${.55 * a})`;
        c.beginPath();
        c.arc(w.d.x + ox, w.d.y + oy, w.d.r * 1.25, 0, TAU);
        c.fill();
      }
    }

    c.lineWidth = 1.2;
    c.setLineDash([3.5, 4.5]);
    c.lineDashOffset = staticFrame ? 0 : -t * 16;
    for (const L of links) {
      const rev = staticFrame ? 1 : clamp01((T - L.delay) / .9);
      if (rev <= 0) continue;
      const e = easeInOut(rev);
      const c1x = L.a.x + (L.cx - L.a.x) * e, c1y = L.a.y + (L.cy - L.a.y) * e;
      const [ex, ey] = quadPoint(L, e, 0, 0);
      c.strokeStyle = `rgba(${BLUE},${L.long ? .4 : .58})`;
      c.beginPath();
      c.moveTo(L.a.x + ox, L.a.y + oy);
      c.quadraticCurveTo(c1x + ox, c1y + oy, ex + ox, ey + oy);
      c.stroke();
    }
    c.setLineDash([]);

    if (!staticFrame && intro >= .6) {
      nextMapPacket -= dtLast;
      if (nextMapPacket <= 0) {
        nextMapPacket = rand(CONFIG.map.packetEvery[0], CONFIG.map.packetEvery[1]);
        const ready = links.filter(L => T - L.delay > 1);
        if (ready.length) mapPackets.push({ L: pick(ready), t: 0, dur: rand(1.4, 2.6), rev: Math.random() < .3 });
      }
      for (let i = mapPackets.length - 1; i >= 0; i--) {
        const pk = mapPackets[i];
        pk.t += dtLast / pk.dur;
        if (pk.t >= 1) { mapPackets.splice(i, 1); continue; }
        const e = easeInOut(pk.t), tt = pk.rev ? 1 - e : e;
        const [x, y] = quadPoint(pk.L, tt, ox, oy);
        const fade = Math.sin(Math.PI * pk.t);
        c.fillStyle = `rgba(${SIGNAL},${.18 * fade})`;
        c.beginPath(); c.arc(x, y, 6 * s, 0, TAU); c.fill();
        c.fillStyle = `rgba(${SIGNAL},${.95 * fade})`;
        c.beginPath(); c.arc(x, y, 2.1 * s, 0, TAU); c.fill();
      }
    }

    for (const p of pins) {
      if (p.hidden) continue;
      const pop = staticFrame ? 1 : easeOutBack(clamp01((T - p.delay) / .55));
      if (pop <= 0) continue;
      const k2 = (p.hub ? 1.35 : 1) * s * pop, x = p.x + ox, y = p.y + oy;
      if (p.mini) {
        c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 3.6 * k2, 0, TAU); c.fill();
        c.fillStyle = `rgb(${BLUE})`; c.beginPath(); c.arc(x, y, 2.4 * k2, 0, TAU); c.fill();
        continue;
      }
      if (!staticFrame) {
        const rings = p.hub ? 2 : 1;
        for (let r = 0; r < rings; r++) {
          const ph = (t * .45 + p.phase + r * .5) % 1;
          c.strokeStyle = `rgba(${BLUE},${.38 * (1 - ph)})`;
          c.lineWidth = 1;
          c.beginPath(); c.arc(x, y, (7 + ph * 17) * k2, 0, TAU); c.stroke();
        }
      }
      c.fillStyle = `rgba(${BLUE},.10)`;
      c.beginPath(); c.arc(x, y, 10.5 * k2, 0, TAU); c.fill();
      c.strokeStyle = `rgba(${BLUE},.28)`;
      c.lineWidth = 1;
      c.stroke();
      c.fillStyle = '#fff';
      c.beginPath(); c.arc(x, y, 4.8 * k2, 0, TAU); c.fill();
      c.fillStyle = `rgb(${BLUE})`;
      c.beginPath(); c.arc(x, y, 3 * k2, 0, TAU); c.fill();
    }
  }

  const PC = CONFIG.particles;
  let particles = [];

  function pickTheme() {
    const brandCount = particles.reduce((n, p) => n + (p.theme === 'brand'), 0);
    const pool = Object.keys(THEMES).filter(key =>
      (PC.themes[key] || 0) > 0 && !(key === 'brand' && brandCount >= PC.maxBrand));
    let r = Math.random() * pool.reduce((s, key) => s + PC.themes[key], 0);
    for (const key of pool) { r -= PC.themes[key]; if (r <= 0) return key; }
    return pool[pool.length - 1];
  }

  function makeParticle(anywhere) {
    const z = rand(.45, 1);
    const p = {
      z, x: rand(0, W), y: anywhere ? rand(0, H) : H + rand(20, 80),
      vy: -rand(7, 18) * z, vx: rand(-2, 2) * z,
      swayAmp: rand(4, 14), swayFreq: rand(.08, .22), phase: rand(0, TAU),
      rot: rand(-.25, .25), vr: rand(-.04, .04),
      accent: Math.random() < PC.accentRatio,
      age: anywhere ? rand(0, 2) : 0, sx: 0, sy: 0, a: 0
    };
    if (Math.random() < PC.nodeShare) {
      p.kind = 'node'; p.radius = rand(1.6, 2.6) * (.6 + .4 * z); p.ring = Math.random() < .35;
    } else {
      const theme = pickTheme(), T = THEMES[theme];
      p.theme = theme;
      if (theme === 'brand') { p.kind = 'brand'; p.text = pick(T.words); p.accent = true; p.rot = 0; p.vr = 0; }
      else if (T.chips) { p.kind = 'chip'; p.text = pick(T.chips); }
      else if (T.icons && Math.random() < PC.iconShare) { p.kind = 'icon'; p.icon = pick(T.icons); p.size = rand(18, 26) * (.6 + .4 * z); }
      else { p.kind = 'text'; p.text = pick(T.words); }
    }
    p.link = p.kind === 'icon' || p.kind === 'node';
    return p;
  }

  function layoutParticles() {
    if (!PC.enabled) { particles = []; return; }
    const n = Math.round(Math.min(PC.max, Math.max(PC.min, W * H * PC.density)));
    if (particles.length < n) while (particles.length < n) particles.push(makeParticle(true));
    else particles.length = n;
    particles.forEach(p => { if (p.x > W) p.x = rand(0, W); });
  }

  function updateParticles(dt) {
    const step = dt * PC.speed;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.age += dt; p.y += p.vy * step; p.x += p.vx * step; p.rot += p.vr * step;
      if (p.y < -80 || p.x < -220 || p.x > W + 220) particles[i] = makeParticle(false);
    }
  }

  function drawChip(x, y, text, size, color, a, dot) {
    g.font = `500 ${size}px ${MONO}`;
    const tw = g.measureText(text).width, pad = size * .55, dotW = dot ? size * .9 : 0;
    const w = tw + pad * 2 + dotW, h = size * 1.75, left = x - w / 2;
    g.beginPath();
    if (g.roundRect) g.roundRect(left, y - h / 2, w, h, h / 2); else g.rect(left, y - h / 2, w, h);
    g.fillStyle = `rgba(${SURFACE},${(dot ? .92 : .6) * a})`; g.fill();
    g.strokeStyle = `rgba(${color},${.55 * a})`; g.lineWidth = 1; g.stroke();
    if (dot) { g.fillStyle = `rgba(${color},${.9 * a})`; g.beginPath(); g.arc(left + pad + size * .25, y, size * .22, 0, TAU); g.fill(); }
    g.fillStyle = `rgba(${color},${.85 * a})`;
    g.fillText(text, left + pad + dotW + tw / 2, y + .5);
  }

  function drawParticles(t, staticFrame) {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const p of particles) {
      const sway = staticFrame ? 0 : Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
      p.sx = p.x + sway + mouse.x * p.z;
      p.sy = p.y + mouse.y * p.z;
      p.a = smooth(0, 1.6, p.age) * smooth(-40, 90, p.y) * smooth(H + 40, H - 90, p.y) * (.45 + .55 * p.z);
    }
    const L = PC.linkDistance, L2 = L * L;
    g.lineWidth = 1;
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i]; if (!a.link) continue;
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j]; if (!b.link) continue;
        const dx = a.sx - b.sx, dy = a.sy - b.sy, d2 = dx * dx + dy * dy;
        if (d2 > L2) continue;
        g.strokeStyle = `rgba(${INK},${(1 - Math.sqrt(d2) / L) * Math.min(a.a, b.a) * .22})`;
        g.beginPath(); g.moveTo(a.sx, a.sy); g.lineTo(b.sx, b.sy); g.stroke();
      }
    }
    for (let pass = 0; pass < 2; pass++) {
      for (const p of particles) {
        if ((p.kind === 'brand') !== (pass === 1)) continue;
        const a = p.a; if (a <= .01) continue;
        const color = p.accent ? BLUE : INK;
        switch (p.kind) {
          case 'text': {
            g.save(); g.translate(p.sx, p.sy); g.rotate(p.rot * .3);
            g.font = `400 ${Math.round(10 + 6 * p.z)}px ${MONO}`;
            g.fillStyle = `rgba(${color},${(p.accent ? .55 : .42) * a})`;
            g.fillText(p.text, 0, 0); g.restore();
            break;
          }
          case 'chip':
            drawChip(p.sx, p.sy, p.text, Math.round(10 + 4 * p.z), color, a * (p.accent ? .9 : .7), false);
            break;
          case 'brand': {
            const size = Math.round(11 + 4 * p.z);
            if (p.text.includes(' ')) drawChip(p.sx, p.sy, p.text, size, BLUE, a * .75, true);
            else { g.font = `500 ${size}px ${MONO}`; g.fillStyle = `rgba(${BLUE},${.6 * a})`; g.fillText(p.text, p.sx, p.sy); }
            break;
          }
          case 'icon': {
            g.save(); g.translate(p.sx, p.sy); g.rotate(p.rot);
            const sc = p.size / 24; g.scale(sc, sc); g.translate(-12, -12);
            g.lineWidth = 1.5 / sc * Math.max(.8, p.z); g.lineCap = 'round'; g.lineJoin = 'round';
            g.strokeStyle = `rgba(${color},${(p.accent ? .6 : .45) * a})`;
            g.stroke(ICONS[p.icon]); g.restore();
            break;
          }
          case 'node':
            g.fillStyle = `rgba(${color},${.6 * a})`;
            g.beginPath(); g.arc(p.sx, p.sy, p.radius, 0, TAU); g.fill();
            if (p.ring) { g.strokeStyle = `rgba(${color},${.25 * a})`; g.lineWidth = 1; g.beginPath(); g.arc(p.sx, p.sy, p.radius + 4, 0, TAU); g.stroke(); }
            break;
        }
      }
    }
  }

  // Soft keep-clear masks rendered at 1x CSS resolution for fast blur & 75% less memory
  function buildMask() {
    k.setTransform(1, 0, 0, 1, 0, 0);
    k.clearRect(0, 0, mask.width, mask.height);
    const h = hero.getBoundingClientRect(), off = 20000, pad = 14;
    k.fillStyle = '#000';
    k.shadowColor = '#000';
    k.shadowBlur = 30;
    k.shadowOffsetX = off;
    hero.querySelectorAll(ZONES).forEach(el => {
      const dy = revealOffsetY(el);
      const r = el.getBoundingClientRect();
      k.fillRect(r.left - h.left - pad - off, r.top - dy - h.top - pad, r.width + pad * 2, r.height + pad * 2);
    });
    if (CONFIG.map.enabled) {
      const B = MAP.border;
      k.beginPath();
      for (let i = 0; i < B.length; i += 2) {
        const x = MB.x + B[i] * MB.w - off, y = MB.y + B[i + 1] * MB.h;
        i ? k.lineTo(x, y) : k.moveTo(x, y);
      }
      k.closePath(); k.fill();
    }
    k.shadowColor = 'transparent';
  }

  function buildLineMask() {
    lk.setTransform(1, 0, 0, 1, 0, 0);
    lk.clearRect(0, 0, lineMask.width, lineMask.height);
    const off = 20000, pad = CONFIG.map.textGap * .7;
    lk.fillStyle = '#000'; lk.shadowColor = '#000'; lk.shadowBlur = 8; lk.shadowOffsetX = off;
    for (const z of lines) {
      lk.fillRect(z.l - pad - off, z.t - pad, z.r - z.l + pad * 2, z.b - z.t + pad * 2);
    }
    lk.shadowColor = 'transparent';
  }

  function applyMask(c, strength, src = mask) {
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'destination-out';
    c.globalAlpha = strength;
    c.drawImage(src, 0, 0, c.canvas.width, c.canvas.height);
    c.restore();
  }

  function render(t, staticFrame) {
    const ox = mouse.x * CONFIG.map.parallax, oy = mouse.y * CONFIG.map.parallax;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (PC.enabled) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, fx.width, fx.height);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawParticles(t, staticFrame);
      applyMask(g, CONFIG.textClear);
      ctx.drawImage(fx, 0, 0);
    }

    const still = staticFrame || reduceMotionQuery.matches;
    if (CONFIG.map.enabled && (mapStart !== null || reduceMotionQuery.matches)) {
      const intro = still ? 1 : clamp01((t - mapStart) / CONFIG.map.introDuration);
      if (intro < 1) {
        ctx.save();
        ctx.beginPath();
        ctx.arc((hub.x + ox) * dpr, (hub.y + oy) * dpr, easeOutCubic(intro) * maxDist * dpr, 0, TAU);
        ctx.clip();
        ctx.drawImage(mapCanvas, ox * dpr, oy * dpr);
        ctx.restore();
      } else {
        ctx.drawImage(mapCanvas, ox * dpr, oy * dpr);
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, fx.width, fx.height);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawMap(g, t, still, ox, oy);
      applyMask(g, 1, lineMask);
      ctx.drawImage(fx, 0, 0);
    }
  }

  function frame(ms) {
    if (!running) return;
    now = ms / 1000;
    if (mapStart === null) mapStart = now;
    const dt = Math.min(.05, now - (last || now));
    last = now; dtLast = dt;
    const ease = 1 - Math.exp(-dt * 3);
    mouse.x += (mouse.tx - mouse.x) * ease;
    mouse.y += (mouse.ty - mouse.y) * ease;
    if (PC.enabled) updateParticles(dt);
    render(now, false);
    rafId = requestAnimationFrame(frame);
  }

  function resize() {
    const rect = hero.getBoundingClientRect();
    W = Math.max(1, rect.width); H = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const c of [canvas, fx, mapCanvas]) {
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
    }
    for (const c of [mask, lineMask]) {
      c.width = Math.round(W);
      c.height = Math.round(H);
    }
    layoutParticles();
    layoutMap();
    buildMask();
    buildLineMask();
    bakeMap();
    if (!running) render(now, true);
  }

  function start() {
    if (running || reduceMotionQuery.matches || !visible || document.hidden) return;
    running = true; last = 0;
    rafId = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = hero.getBoundingClientRect();
    mouse.px = e.clientX - r.left; mouse.py = e.clientY - r.top;
    mouse.tx = (mouse.px / r.width - .5) * -CONFIG.parallax;
    mouse.ty = (mouse.py / r.height - .5) * -CONFIG.parallax;
  });
  hero.addEventListener('pointerleave', () => {
    mouse.tx = 0; mouse.ty = 0; mouse.px = mouse.py = -1e4;
  });
  window.addEventListener('themechange', () => {
    readTheme();
    bakeMap();
    if (!running) render(now, true);
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visible ? start() : stop();
    }).observe(hero);
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  reduceMotionQuery.addEventListener?.('change', () => {
    if (reduceMotionQuery.matches) { stop(); render(now, true); } else start();
  });

  let resizeTimer = 0;
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 120);
    }).observe(hero);
  } else {
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 120);
    });
  }

  resize();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
  start();
})();

/* ---------- 3. client ticker ----------
   Each track holds one .marq-group of logos. We clone it once so the
   track is exactly twice its own width — the CSS then slides it by 50%
   and restarts, which reads as an endless loop with no visible jump.
   The clone is aria-hidden so screen readers announce each logo once. */
document.querySelectorAll('.marq-track').forEach(track => {
  const group = track.querySelector('.marq-group');
  if (!group) return;
  group.querySelectorAll('.marq-item').forEach(item => {
    if (!item.dataset.org) {
      const img = item.querySelector('img');
      if (img && img.alt) item.dataset.org = img.alt;
    }
  });
  const clone = group.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  track.appendChild(clone);
});

/* ---------- 3b. portfolio category filters ---------- */
const portfolioFilters = document.getElementById('portfolioFilters');
const portfolioGrid = document.getElementById('portfolioGrid');
const portfolioFilterStatus = document.getElementById('portfolioFilterStatus');

if (portfolioFilters && portfolioGrid) {
  const ALLOWED_FILTERS = new Set(['all', 'web', 'mobile', 'cloud']);
  const filterPill = portfolioFilters.querySelector('.proj-filter-pill');
  const filterBtns = Array.from(portfolioFilters.querySelectorAll('.proj-filter[data-filter]'));
  const cards = Array.from(portfolioGrid.querySelectorAll('.proj-card'));

  const positionPill = (btn, animate = true) => {
    if (!filterPill || !btn) return;
    if (!animate) {
      portfolioFilters.classList.remove('is-animated');
    } else if (!reduceMotion) {
      portfolioFilters.classList.add('is-animated');
    }
    filterPill.style.setProperty('--pill-x', `${btn.offsetLeft}px`);
    filterPill.style.setProperty('--pill-y', `${btn.offsetTop}px`);
    filterPill.style.setProperty('--pill-w', `${btn.offsetWidth}px`);
    filterPill.style.setProperty('--pill-h', `${btn.offsetHeight}px`);
    portfolioFilters.classList.add('has-pill');
    if (!animate && !reduceMotion) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => portfolioFilters.classList.add('is-animated'));
      });
    }
  };

  const getActiveBtn = () =>
    filterBtns.find(btn => btn.classList.contains('is-active')) || filterBtns[0];

  let currentFilter = 'all';

  const applyFilter = selected => {
    const filter = ALLOWED_FILTERS.has(selected) ? selected : 'all';
    if (filter === currentFilter) return;
    currentFilter = filter;

    let nextActiveBtn = filterBtns[0];
    filterBtns.forEach(btn => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
      if (active) nextActiveBtn = btn;
    });

    positionPill(nextActiveBtn, true);

    const matchedCards = [];
    cards.forEach(card => {
      const cats = (card.dataset.category || '').split(/\s+/).filter(Boolean);
      const match = filter === 'all' || cats.includes(filter);
      card.classList.remove('is-filtered-in');
      card.hidden = !match;
      if (match) {
        card.style.setProperty('--reveal-delay', '0ms');
        card.classList.add('in');
        matchedCards.push(card);
      }
    });

    if (!reduceMotion && matchedCards.length) {
      // Single reflow resets keyframes across all visible cards cleanly without layout thrashing
      void portfolioGrid.offsetWidth;
      matchedCards.forEach((card, idx) => {
        const delayMs = Math.min(idx * 45, 315);
        card.style.setProperty('--filter-delay', `${delayMs}ms`);
        card.classList.add('is-filtered-in');
      });
    }

    if (portfolioFilterStatus) {
      const label = nextActiveBtn ? nextActiveBtn.textContent.trim() : 'All Projects';
      portfolioFilterStatus.textContent = `Showing ${matchedCards.length} ${matchedCards.length === 1 ? 'project' : 'projects'} in ${label}.`;
    }
  };

  portfolioGrid.addEventListener('animationend', e => {
    if (e.animationName === 'projCardEnter' && e.target.classList.contains('proj-card')) {
      e.target.classList.remove('is-filtered-in');
    }
  });

  positionPill(getActiveBtn(), false);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => positionPill(getActiveBtn(), false));
  }
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => positionPill(getActiveBtn(), false)).observe(portfolioFilters);
  } else {
    window.addEventListener('resize', () => positionPill(getActiveBtn(), false), { passive: true });
  }

  portfolioFilters.addEventListener('click', e => {
    const targetBtn = e.target.closest('.proj-filter[data-filter]');
    if (!targetBtn || !portfolioFilters.contains(targetBtn)) return;
    applyFilter(targetBtn.dataset.filter);
  });
}

/* ---------- 5. enquiry form (direct AJAX email delivery to info@yuevaanconsultancy.bt) ----------
   Works on static GitHub Pages with zero backend or API keys via FormSubmit AJAX.
   Validates all inputs strictly, delivers directly to info@yuevaanconsultancy.bt with
   Reply-To set to the sender, and shows a clean success/failure toast notification. */
const form = document.getElementById('enquiry');

if (form) {
  // Enable custom live-region validation only when JS is active; keeps native HTML5
  // constraint validation intact for JS-disabled visitors and sandboxed iframes.
  form.noValidate = true;

  const ENQUIRY_EMAIL = 'tech@yuevaanconsultancy.bt';
  const FORMSUBMIT_AJAX_URL = `https://formsubmit.co/ajax/${ENQUIRY_EMAIL}`;
  const sendBtn = document.getElementById('sendBtn');

  const ALLOWED_SERVICES = new Set([
    'Web application',
    'Mobile application',
    'Cloud & migration',
    'Infrastructure & networking',
    'ERP implementation',
    'System integration',
    'Not sure yet',
  ]);
  const ALLOWED_TIMELINES = new Set([
    'Tender in progress',
    'Within 3 months',
    'This year',
    'Exploring',
  ]);

  let lastSubmittedAt = 0;
  let isSubmitting = false;
  let toastTimer = 0;

  const showFormToast = (text, isError = false) => {
    let toast = document.getElementById('formToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'formToast';
      toast.className = 'form-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }

    toast.textContent = '';
    toast.classList.toggle('is-error', isError);

    const icon = document.createElement('span');
    icon.className = 'form-toast-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = isError ? '!' : '✓';

    const msg = document.createElement('span');
    msg.className = 'form-toast-msg';
    msg.textContent = text;

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'form-toast-close';
    close.setAttribute('aria-label', 'Dismiss notification');
    close.textContent = '×';
    close.addEventListener('click', () => toast.classList.remove('is-visible'));

    toast.append(icon, msg, close);
    clearTimeout(toastTimer);
    requestAnimationFrame(() => toast.classList.add('is-visible'));
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 4500);
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (isSubmitting) return;

    // Defense-in-depth framing guard
    let isFramed = false;
    try {
      isFramed = window.self !== window.top;
    } catch {
      isFramed = true;
    }
    if (isFramed) {
      showFormToast('Failed to send enquiry. Please open yuevaanconsultancy.bt directly.', true);
      return;
    }

    // Honeypot — a bot fills every field it finds, a person never sees this one.
    const honeypot = form.elements.namedItem('_honey');
    if (honeypot && honeypot.value !== '') return;

    if (Date.now() - lastSubmittedAt < 3000) {
      showFormToast('Please wait a moment before sending again.', true);
      return;
    }

    // Trim text inputs so whitespace-only values cannot bypass required/minlength checks
    for (const fieldName of ['name', 'organisation', 'email', 'phone', 'message']) {
      const el = form.elements.namedItem(fieldName);
      if (el && typeof el.value === 'string') {
        el.value = el.value.trim();
      }
    }

    const svcEl = form.elements.namedItem('service');
    const whenEl = form.elements.namedItem('timeline');
    const allowlistValid =
      Boolean(svcEl && ALLOWED_SERVICES.has(svcEl.value)) &&
      Boolean(whenEl && ALLOWED_TIMELINES.has(whenEl.value));

    if (!form.checkValidity() || !allowlistValid) {
      showFormToast('Please fill in all required fields, including service and timeline.', true);
      form.querySelector(':invalid')?.focus();
      return;
    }

    const getVal = key => (form.elements.namedItem(key)?.value || '').trim();
    const name = getVal('name');
    const organisation = getVal('organisation');
    const email = getVal('email');
    const phone = getVal('phone');
    const service = getVal('service');
    const timeline = getVal('timeline');
    const message = getVal('message');

    const submittedSnapshot = { name, organisation, email, phone, service, timeline, message };
    const fieldsUnchanged = () =>
      Object.entries(submittedSnapshot).every(([k, v]) => getVal(k) === v);

    const subject = `Project Enquiry: ${service} — ${name}${organisation ? ` (${organisation})` : ''}`;
    let submittedBtt = '';
    try {
      submittedBtt = `${new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Thimphu',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date())} (Bhutan Time)`;
    } catch {
      submittedBtt = new Date().toUTCString();
    }

    const payload = {
      From: organisation ? `${name} — ${organisation}` : name,
      Email: email,
      Phone: phone || 'Not provided',
      Service: service,
      Timeline: timeline,
      Message: message,
      'Received At': submittedBtt,
      _subject: subject,
      _replyto: email,
      _template: 'basic',
      _captcha: 'false',
      _honey: '',
    };

    if (window.location && window.location.protocol === 'file:') {
      showFormToast('Form submission works on the live website — please email tech@yuevaanconsultancy.bt.', true);
      return;
    }

    isSubmitting = true;
    const origBtnText = sendBtn ? sendBtn.textContent : '';
    if (sendBtn) {
      sendBtn.disabled = true;
      sendBtn.textContent = 'Sending…';
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 12000) : 0;

    try {
      const res = await fetch(FORMSUBMIT_AJAX_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined,
      });

      const data = await res.json().catch(() => ({}));
      const ok = res.ok && (data.success === true || data.success === 'true');
      if (!ok) {
        if (typeof data.message === 'string' && /activat|confirm/i.test(data.message)) {
          showFormToast('Activation email sent to tech@yuevaanconsultancy.bt — confirm it once, then resend.', true);
          return;
        }
        throw new Error('Delivery failed');
      }

      lastSubmittedAt = Date.now();
      if (fieldsUnchanged()) form.reset();
      showFormToast('Enquiry sent successfully! We will reply within one working day.', false);
    } catch {
      showFormToast('Failed to send enquiry. Please email tech@yuevaanconsultancy.bt or message us on WhatsApp.', true);
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      isSubmitting = false;
      if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.textContent = origBtnText || 'Send enquiry →';
      }
    }
  });
}
