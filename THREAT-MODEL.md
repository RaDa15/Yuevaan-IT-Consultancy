# Threat Model — Yuevaan IT Consultancy Website

**Repository:** `Yuevaan-IT-Consultancy` (`https://yuevaanconsultancy.bt/`)  
**Status:** All in-repository hardening patches applied and verified in headless/live Chrome (zero CSP or console errors)  
**Last Updated:** 2026-12-14

---

## 1. System Overview

This repository contains the static corporate website for **Yuevaan IT Consultancy** (Thimphu, Bhutan). It consists exclusively of vanilla HTML5, CSS3, ES2020+ browser JavaScript, declarative SVG, self-hosted WOFF2 fonts, and static media with **zero** server-side code, build tools, npm dependencies, user accounts, or first-party cookies:

- **HTML pages:** `index.html`, `privacy.html`, `terms.html`, `404.html`
- **Client scripts:** `theme-init.js` (render-blocking `<head>` bootstrap), `script.js` (`defer`)
- **Styles & self-hosted fonts:** `style.css`, `fonts/fonts.css`, `fonts/*.woff2` (8 local WOFF2 files covering `Archivo`, `Public Sans`, and `IBM Plex Mono`)
- **Static media & configs:** `motion/yuevaan-team-animation.svg`, `images/**` (96 WebP/PNG/JPG assets), `videos/yuevaan-team-animation-social.mp4` (unreferenced; `media-src 'none'`), `_headers`, `robots.txt`, `sitemap.xml`, `.gitignore`, `.hintrc`
- **Out-of-repo dependencies:**
  - Same-origin `POST /api/enquiry` backend endpoint (`index.html:913`, `script.js:1224-1325`, `robots.txt:3`)
  - Web server / CDN / hosting layer (TLS, DNS, HTTP response headers — `_headers` provided for Cloudflare Pages / Netlify; mirror in Nginx/Apache/Caddy if self-hosted)
  - Single third-party runtime embed: lazy **Google Maps Embed** iframe (`https://www.google.com/maps/embed`) on `index.html` only (`referrerpolicy="no-referrer"`, sandboxed)

---

## 2. Security Objectives & Protected Assets

| Asset | Confidentiality | Integrity | Availability | Notes |
| :--- | :---: | :---: | :---: | :--- |
| **Visitor DOM & Browser Execution Context** | Medium | **High** | Medium | Prevent arbitrary script execution (XSS), CSS injection, UI redress/clickjacking, or deceptive framing on `yuevaanconsultancy.bt`. |
| **Visitor Enquiry PII** (`name`, `organisation`, `email`, `phone`, `service`, `timeline`, `message`) | **High** | **High** | Medium | Collected in `index.html:919-963`, submitted to `POST /api/enquiry`, retained 24 months per `privacy.html:125`. |
| **Operator Inbox & `/api/enquiry` Backend** *(out-of-repo)* | **High** | **High** | **High** | Protect against spam flooding, SMTP/email-header injection, stored XSS in admin/email notifications, SQL/NoSQL injection, and CSV formula injection. |
| **Brand Content & Public Static Assets** | Public | **High** | Medium | Maintain repository integrity, clean contact links (`info@yuevaanconsultancy.bt`, WhatsApp, LinkedIn), and accurate public portfolio/legal pages. |
| **Client Theme Preference (`localStorage['yv-theme']`)** | Public | Low | Low | Non-sensitive `'light' \| 'dark'` UI preference only (`theme-init.js:8-10`, `script.js:41`). |

---

## 3. Architecture & Trust Boundaries

```mermaid
flowchart LR
  subgraph T1["Untrusted Internet / Browser"]
    Visitor["Public Visitor\n(JS-enabled or JS-disabled)"]
    Bot["Automated Bot / Crawler"]
    AttackerSite["Cross-Origin Malicious Site\n(Iframe / Linker)"]
  end

  subgraph T2["Browser Same-Origin Context (yuevaanconsultancy.bt)"]
    HTML["Static HTML Pages\n(index, privacy, terms, 404)\nStrict Meta CSP + Self-Hosted Fonts"]
    JS["theme-init.js + script.js\n(localStorage, Canvas, SVG Blob,\nFramed-Submit Guard, Form)"]
    LS["localStorage['yv-theme']"]
  end

  subgraph T3["Third-Party Origins"]
    GMaps["Google Maps Embed\nwww.google.com/maps/embed\n(Sandboxed + no-referrer)"]
    Social["External Links\ninvestbhutan.gov.bt / Social / wa.me\n(noopener noreferrer)"]
  end

  subgraph T4["Out-of-Repo Production Infrastructure"]
    Edge["Web Server / CDN / TLS\n(_headers: frame-ancestors 'none',\nX-Frame-Options, HSTS, nosniff)"]
    API["POST /api/enquiry Backend\n(Server Validation, Honeypot,\nRate Limit, Mail/DB Retention)"]
  end

  Visitor -->|HTTPS GET| Edge
  Bot -->|Crawl / Direct POST| Edge
  AttackerSite -.->|"Cross-Origin Frame\n(Blocked by _headers + JS Guard)"| HTML
  Edge -->|Static Files + Self-Hosted Fonts| HTML
  HTML --> JS
  JS <-->|Allowlist: light/dark| LS
  HTML -->|"Lazy Sandboxed Iframe (index.html only)"| GMaps
  HTML -->|"New Tab (isolated)"| Social
  JS -->|"fetch POST FormData\nredirect:'error' + X-Requested-With"| API
  HTML -.->|"No-JS Fallback POST\n(Native HTML5 Validation Active)"| API
```

### Trust Boundaries
1. **TB-1 — Public Visitor / Bot → Browser Static Frontend (`index.html`, `privacy.html`, `terms.html`, `404.html`, `theme-init.js`, `script.js`, `fonts/`):** All scripts, styles, and fonts are strictly first-party (`default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`), with zero inline scripts, zero `on*` handlers, zero inline `style=` attributes, and `textContent`-only DOM writes.
2. **TB-2 — Browser Frontend → Out-of-Repo `POST /api/enquiry` Backend (`index.html:913-971`, `script.js:1224-1325`):** Untrusted visitor PII crosses from client browser into backend storage and staff reply workflows (`privacy.html:99-106,125`). Client validation (now valid in both JS-enabled and JS-disabled modes, including ECMAScript `v`-mode phone regex) and `redirect: 'error'` are defense-in-depth; authoritative validation, anti-injection neutralization, honeypot discard, and rate limiting **must** be enforced server-side.
3. **TB-3 — Cross-Origin Framing Site → `index.html` Enquiry Form:** Mitigated in-repo via `_headers` (`Content-Security-Policy: frame-ancestors 'none'` and `X-Frame-Options: DENY`), removal of static `novalidate` (preventing single-click empty native submission in `<iframe sandbox="allow-forms">`), and a JS `window.self !== window.top` framing guard in `script.js`. Authoritative enforcement requires a host/CDN that serves HTTP response headers (Cloudflare Pages / Netlify consume `_headers` natively; Nginx/Apache/Caddy must mirror `_headers`; static GitHub Pages does not serve custom HTTP headers).
4. **TB-4 — First-Party Document ↔ Third-Party Origins:** Google Fonts has been **completely eliminated** via self-hosting under `/fonts`. The sole remaining third-party embed is the lazy Google Maps `<iframe>` on `index.html` only (`frame-src https://www.google.com/maps/embed`, `referrerpolicy="no-referrer"`, `sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"`); all secondary pages enforce `frame-src 'none'`.
5. **TB-5 — Static Asset / SVG Direct Access (`motion/yuevaan-team-animation.svg`):** Static SVG contains zero scripts, event handlers, `<foreignObject>`, or external URLs; `_headers` adds `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; sandbox` and `X-Content-Type-Options: nosniff` on `/motion/*`; `script.js` validates `Content-Type: image/svg+xml`, `redirect: 'error'`, `<= 512 KB` size cap, `<svg` prefix, and revokes Blob URLs on swap, error, and `pagehide`.
6. **TB-6 — Repository & Deployment Pipeline (`RaDa15/Yuevaan-IT-Consultancy` → Production Host):** `.gitignore` excludes secrets/keystores/IDE configs; zero secrets exist in source or git history. Hosting/DNS governance (dedicated `yuevaanconsultancy.bt` HTTPS origin, SPF/DKIM/DMARC, GitHub 2FA & `main` branch protection) remains an operator responsibility.

---

## 4. Entry Surfaces & Controls After Hardening

| Surface | Source Location | Controls Enforced in Repository | Residual Dependency (Out-of-Repo Only) |
| :--- | :--- | :--- | :--- |
| **Enquiry Form (JS path)** | `index.html:913-971`, `script.js:1224-1325` | Dynamic `form.noValidate = true`, `window.self !== window.top` framing refusal, honeypot drop, 3s cooldown, `.trim()`, `ALLOWED_SERVICES`/`ALLOWED_TIMELINES`, valid `v`-mode phone regex (`[0-9+\(\)\s.\-]{6,25}`), `form.getAttribute('action')` same-origin check, `redirect: 'error'`, 12s timeout, `X-Requested-With`, hardcoded `textContent` status | `/api/enquiry` backend implementation (validation, mail-header/SQL/HTML/CSV neutralization, honeypot discard, rate limiting, 24-month retention). |
| **Enquiry Form (No-JS / Sandboxed Iframe)** | `index.html:913` | Static `novalidate` removed — browser enforces `required`, `type="email"`, `minlength="10"`, and `pattern` natively; CSP `form-action 'self'`; `_headers` sets `frame-ancestors 'none'` + `X-Frame-Options: DENY` | Production web server/CDN must serve HTTP framing headers (`_headers` or server vhost) and `/api/enquiry` must reject invalid/empty POSTs. |
| **Services SVG Replay & Asset** | `index.html:286-287`, `script.js:211-318`, `motion/yuevaan-team-animation.svg`, `_headers` | Normalized `parsed.href`, same-origin + `.svg` check, `redirect: 'error'`, `Content-Type: image/svg+xml` check, `512 KB` cap, `<svg` check, `<img>`-confined `blob:` URL, safe `URL.searchParams` fallback, Blob revocation on swap/error/`pagehide`, script-free SVG, `_headers` SVG sandbox CSP | Hosting layer must serve `_headers` (or mirror `/motion/*` headers). |
| **Theme Persistence & Image Error Fallbacks** | `theme-init.js:5-36`, `script.js:20-46`, `style.css:135-137` | Strict `'light' \| 'dark'` allowlist inside `try/catch`; capturing error listener uses `textContent` and `.is-hidden` class (zero inline style attributes) | None. |
| **Nav Scroll-Spy, Counters, Canvas** | `script.js:72-198,325-1200` | `document.getElementById` (no `querySelector` selector injection), `Number.isFinite` + clamped decimals `[0, 20]` in `animateCount()`, `textContent`-only writes, bounded canvas resources (`10-30` particles, `<=28` twinkles, `dpr<=2`, 120ms debounce) | None. |
| **Fonts & Third-Party Embeds** | `fonts/fonts.css`, `fonts/*.woff2`, `index.html:13-14,47-48,900-906`, `privacy.html`, `terms.html`, `404.html` | **Zero** Google Fonts requests; `style-src 'self'; font-src 'self'; media-src 'none'`; `img-src 'self'` (`blob:` only on `index.html`); `frame-src 'none'` on secondary pages; Google Maps iframe restricted to `frame-src https://www.google.com/maps/embed`, `referrerpolicy="no-referrer"`, cross-origin `sandbox` | None in-repo (Google Maps iframe IP/cookie behavior is disclosed in `privacy.html:113-120`). |
| **Outbound Links** | All 4 HTML pages | All 19 `target="_blank"` anchors set `rel="noopener noreferrer"`; document `strict-origin-when-cross-origin` referrer | None. |
| **404, Config & Repo Hygiene** | `404.html`, `_headers`, `.gitignore`, `robots.txt`, `sitemap.xml` | `noindex, follow`, identical strict CSP, expanded `.gitignore` (`*.p8`, `*.jks`, `*.keystore`, `credentials.json`, `.idea/`), zero secrets in tree or git history | `404.html` keeps relative paths for GitHub Pages subpath compatibility (switch to root-relative paths when exclusively bound to custom domain `yuevaanconsultancy.bt`); exclude `videos/` and `.hintrc` from deployment bundle. |

---

## 5. STRIDE Residual Risk Matrix

| Category | Threat Scenario | Boundary | In-Repo Status | Remaining Out-of-Repo Owner Verification |
| :--- | :--- | :---: | :--- | :--- |
| **Spoofing** | Reverse tabnabbing or email spoofing of `yuevaanconsultancy.bt` | TB-4, TB-6 | **Mitigated** (`rel="noopener noreferrer"` on all 19 external links) | Verify SPF, DKIM, and DMARC (`p=quarantine`/`reject`) on `yuevaanconsultancy.bt`. |
| **Tampering** | DOM XSS, CSS injection, or third-party font CSS tampering | TB-1, TB-4, TB-5 | **Mitigated** (self-hosted fonts, `script-src 'self'; style-src 'self'; font-src 'self'`, zero inline scripts/styles, `textContent`-only, script-free SVG) | None for static frontend. |
| **Tampering** | Indirect injection (email header CR/LF, stored XSS in admin/email, SQL/NoSQL, CSV formulas) via `POST /api/enquiry` | TB-2 | **Client Hardened** (`v`-mode phone regex fixed, native HTML5 validation restored without JS, `redirect: 'error'`) | **Required:** verify `/api/enquiry` server-side validation, CR/LF rejection, parameterized queries, HTML escaping, and CSV formula neutralization. |
| **Tampering** | Clickjacking / UI redress framing `index.html#contact` | TB-3 | **Hardened** (`_headers` `frame-ancestors 'none'` + `X-Frame-Options: DENY`, static `novalidate` removed, JS `window.self !== window.top` framing guard) | **Required:** confirm production host/CDN actually emits the HTTP headers from `_headers` (GitHub Pages does not serve `_headers`; use Cloudflare Pages/proxy or server vhost). |
| **Repudiation** | Unattributed enquiry submissions or disputed deletion requests | TB-2 | **N/A (static client)** | Log submission timestamps/request IDs and retention/deletion audit trails in `/api/enquiry` backend. |
| **Information Disclosure** | Third-party tracking via Google Fonts / Maps referrer or secret leakage | TB-4, TB-6 | **Mitigated** (Google Fonts eliminated; Maps iframe set to `referrerpolicy="no-referrer"` and disclosed in `privacy.html`; zero secrets in repo/history; expanded `.gitignore`) | Exclude unreferenced `videos/yuevaan-team-animation-social.mp4` and `.hintrc` from webroot publishing if deploying via custom build. |
| **Denial of Service** | Client canvas/SVG exhaustion or `/api/enquiry` spam flooding | TB-1, TB-2 | **Client Mitigated** (bounded canvas, SVG `512 KB` cap & Blob revocation, 3s cooldown, honeypot) | **Required:** enforce server-side rate limiting, body-size limits, and `company_url` honeypot discard on `/api/enquiry`. |
| **Elevation of Privilege** | Iframe breakout or repo/supply-chain tampering | TB-4, TB-6 | **Iframe Mitigated** (cross-origin `sandbox`, zero `postMessage`) | Enforce GitHub 2FA, `main` branch protection, and dedicated `https://yuevaanconsultancy.bt/` HTTPS hosting. |

---

## 6. Out-of-Repository Production Owner Checklist

All in-repository security issues and hardening items have been patched and verified in Chrome with zero CSP or console errors. To achieve zero residual risk in production, verify these **three external infrastructure items** outside this repository:

1. **Production HTTP Headers:** Host behind Cloudflare Pages / Netlify (which automatically serve `_headers`) or mirror `_headers` in your Nginx/Apache/Caddy config so `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Cross-Origin-Opener-Policy`, `Permissions-Policy`, and `/motion/*` SVG sandbox CSP are emitted as real HTTP headers.
2. **`POST /api/enquiry` Backend Contract:** Enforce server-side schema/length/allowlist validation (for both `multipart/form-data` and `application/x-www-form-urlencoded`), `Origin`/`Sec-Fetch-Site` checks, server-side `company_url` honeypot discard, IP rate limiting, CR/LF mail-header stripping, parameterized DB queries, HTML escaping in notifications/admin views, CSV formula neutralization, and 24-month retention purging (`privacy.html:125`).
3. **DNS, Email & GitHub Governance:** Verify enforced HTTPS on dedicated `https://yuevaanconsultancy.bt/` (switch `404.html` relative paths to root-relative once off GitHub Pages subpath), configure SPF/DKIM/DMARC on `yuevaanconsultancy.bt`, and enable 2FA + branch protection on `main` in `RaDa15/Yuevaan-IT-Consultancy`.
