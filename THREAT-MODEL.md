# Threat Model — Yuevaan IT Consultancy Website

**Repository:** `Yuevaan-IT-Consultancy` (`https://yuevaanconsultancy.bt/`)  
**Hosting:** Static **GitHub Pages**  
**Last Updated:** 2026-12-23

---

## 1. System Overview

This repository contains the static corporate website for **Yuevaan IT Consultancy** (Thimphu, Bhutan). It consists exclusively of vanilla HTML5, CSS3, ES2020+ browser JavaScript, self-hosted WOFF2 fonts, and static media with **zero** server-side code, build tools, npm dependencies, user accounts, or first-party cookies:

- **HTML pages:** `index.html`, `privacy.html`, `terms.html`, `404.html` (root-relative paths for nested 404s)
- **Client scripts:** `theme-init.js` (early theme bootstrap, image fallback, preloader failsafe), `script.js` (`defer`), `chatbot/knowledge.js` (`defer`), `chatbot/chatbot.js` (`defer`)
- **Styles & self-hosted fonts:** `style.css`, `chatbot/chatbot.css`, `fonts/fonts.css`, `fonts/*.woff2` (8 local WOFF2 files covering `Archivo`, `Public Sans`, and `IBM Plex Mono`)
- **Static media & configs:** `videos/yuevaan-team-animation-3d.mp4`, `images/**` (WebP/PNG/JPG assets), `robots.txt`, `sitemap.xml`, `.gitignore`, `.hintrc`
- **Automated tests:** `tests/chatbot.test.mjs`, `tests/site.test.mjs` (zero-dependency Node ESM)
- **Third-party runtime embed:** Single lazy **Google Maps Embed** iframe (`https://www.google.com/maps/embed`) on `index.html` only (`referrerpolicy="no-referrer"`, sandboxed)

---

## 2. Security Objectives & Protected Assets

| Asset | Confidentiality | Integrity | Availability | Notes |
| :--- | :---: | :---: | :---: | :--- |
| **Visitor DOM & Browser Execution Context** | Medium | **High** | Medium | Prevent XSS, CSS injection, and deceptive framing on `yuevaanconsultancy.bt`. |
| **Visitor Enquiry Input** (`name`, `organisation`, `email`, `phone`, `service`, `timeline`, `message`) | **High** | **High** | Medium | Validated client-side in `script.js` and handed directly to the visitor's email app via `mailto:info@yuevaanconsultancy.bt` (no server storage or third-party form relay). |
| **Brand Content & Public Static Assets** | Public | **High** | Medium | Maintain repository integrity, accurate contact links (`info@yuevaanconsultancy.bt`, WhatsApp, LinkedIn), and clean public portfolio/legal pages. |
| **Client Theme Preference (`localStorage['yv-theme']`)** | Public | Low | Low | Non-sensitive `'light' \| 'dark'` UI preference only (`theme-init.js`, `script.js`). The chatbot writes zero browser storage. |

---

## 3. Trust Boundaries & In-Repo Controls

1. **TB-1 — Static Frontend (`index.html`, `privacy.html`, `terms.html`, `404.html`, `theme-init.js`, `script.js`, `chatbot/*`):**
   - Strict `<meta>` CSP on all 4 pages (`default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; object-src 'none'; base-uri 'self'`).
   - `index.html` additionally allows `media-src 'self'`, `frame-src https://www.google.com/maps/embed`, and `form-action 'self' mailto:`. Secondary pages lock down `media-src 'none'`, `frame-src 'none'`, and `form-action 'self'`.
   - Zero inline scripts, zero `on*` handlers, zero `.innerHTML` writes, and zero browser storage writes from `chatbot/`.
2. **TB-2 — Enquiry Form (`index.html`, `script.js`):**
   - 100% client-side `mailto:info@yuevaanconsultancy.bt` with no backend API or third-party relay.
   - Enforces dynamic `form.noValidate = true` (native HTML5 validation stays active without JS), `window.self !== window.top` framing refusal, honeypot drop (`company_url`), 3-second cooldown, input trimming, service/timeline allowlists, and a 1,900-character `mailto:` URL cap so email clients never silently drop long briefs.
3. **TB-3 — Third-Party Embeds & External Links:**
   - Zero Google Fonts requests (all fonts self-hosted under `/fonts`).
   - Lazy Google Maps `<iframe>` on `index.html` only (`referrerpolicy="no-referrer"`, cross-origin `sandbox`), disclosed in `privacy.html`.
   - All `target="_blank"` outbound links include `rel="noopener noreferrer"`.
4. **TB-4 — Repository Hygiene:**
   - `.gitignore` excludes secrets, private keys, IDE configs, `node_modules/`, and raw Blender source files (`videos/source/`, `*.blend`).

---

## 4. Out-of-Repository Production Owner Checklist

Because **GitHub Pages does not serve custom HTTP response headers** (it ignores `_headers` files), verify these external controls outside the repository:

1. **HTTP Security Headers (Optional via Cloudflare DNS Proxy):** If you want server-enforced `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, and `Permissions-Policy`, proxy `yuevaanconsultancy.bt` through Cloudflare's free tier and attach Response Header Transform Rules.
2. **DNS, HTTPS & Email Auth:** Enforce HTTPS on `https://yuevaanconsultancy.bt/` in GitHub Pages settings, and configure SPF, DKIM, and DMARC (`p=quarantine` or `reject`) for `yuevaanconsultancy.bt`.
3. **GitHub Governance:** Enable 2FA and branch protection on `main` in the repository settings.
