# SEO: how Google finds and reads the XPact website

> 🌐 **XPact online:** [xpact.bsharp.se](https://xpact.bsharp.se/) · free [online XML validator](https://xpact.bsharp.se/validator/) · [docs](https://xpact.bsharp.se/docs/) · [W3C conformance and benchmarks](https://xpact.bsharp.se/benchmarks/) <!-- xpact-site-banner -->

[← website docs](README.md)

> **What:** the changes to `website/frontend/` that let Google find, read and rank XPact for searches such as "XML parser", "online XML validator", "XML parsing library C#" and "Expat alternative".
> **Where:** `website/frontend/` (`src/seo/meta.ts`, `src/entry-server.tsx`, `scripts/prerender.mjs`, `scripts/seo-check.ps1`, `scripts/seo-audit.sh`). First built and tested in a separate copy, then moved here.
> **Status (2026-11-29):** ✅ builds · ✅ 43/43 SEO checks · ✅ 0 console errors / 0 hydration warnings in Chromium.

**2 steps behind:** the owner's SEO goal and keyword list → online research (below) → these changes.

---

## 1. Quick start

| Step | Command (inside `website/frontend/`) |
|---|---|
| Install | `npm ci` |
| Build (prerender + sitemap) | `npm run build` |
| Check SEO of the build | `.\scripts\seo-check.ps1` |
| Look at it | `npx vite preview --port 4173` → <http://localhost:4173/> (API on :5080 for live numbers) |

Hosting: `dist/` still goes into the API's `wwwroot` (`publish.ps1` unchanged). **One server change was needed** (`Program.cs`): routing runs before `UseDefaultFiles`, so the catch-all `MapFallbackToFile("index.html")` answered `/docs/` with the home page. Each page folder now gets its own fallback (`docs/{*path:nonfile}` → `docs/index.html`); `/docs` and `/docs/` both work, no redirect. Test: `SiteFallbackTests` (6 cases; 2 fail on the old code).

---

## 2. What changed and why

| ✅ | Change | Why (Google) | Files |
|---|---|---|---|
| ✅ | **Prerender every page to real HTML at build time** (React `react-dom/static` + `StaticRouter`, then hydrate) | Before, Google got an empty `<div id="root">` and had to run JavaScript. Now the full text is in the HTML (Docs 7k chars, Comparison 16k). Google recommends SSR/prerendering for SPAs. | `src/entry-server.tsx`, `scripts/prerender.mjs`, `src/main.tsx`, `src/App.tsx` |
| ✅ | **Own title and meta description per page**, main search phrase first, ≤ 60 / ≤ 160 chars | Title link and snippet in the results; matches "XML parser", "online XML validator", "XML parsing library", "Expat" | `src/seo/meta.ts` |
| ✅ | **Canonical URL per page** with trailing slash (`/docs/`) | One preferred URL per page; same URL as the prerendered file, so no redirect | `src/seo/meta.ts`, `Layout.tsx` nav, `Home.tsx`, `NotFound.tsx` links |
| ✅ | **Structured data (JSON-LD)**: `WebSite`, `SoftwareApplication` (home), `WebApplication` (validator), `BreadcrumbList` | Helps Google understand what XPact is. **No `aggregateRating`**: no real ratings exist, and invented ones break Google's rules | `src/seo/meta.ts` |
| ✅ | **`sitemap.xml` generated at build** + `Sitemap:` line in `robots.txt` | Discovery; `lastmod` only when it is true (git date), no `changefreq`/`priority` (Google ignores them) | `scripts/prerender.mjs`, `public/robots.txt` |
| ✅ | **Open Graph / Twitter tags** | Good previews when the link is shared (GitHub, LinkedIn, forums), which brings visits and links | `src/seo/meta.ts` |
| ✅ | **404 page gets `noindex`**, no canonical | No "soft 404s" in the index | `src/seo/meta.ts` (`applySeo`) |
| ✅ | **H1s carry the search phrases** (Online XML validator, XML parsing library for C and C#, XML parser benchmarks and W3C conformance) | Clear topic per page | `src/pages/*.tsx` |
| ✅ | **New helpful content on Home**: "What is an XML parser?", "XML parsing vs XML validation", "Who is XPact for?" with internal links | Answers the actual search intent; honest that the validator checks well-formedness, not XSD | `src/pages/Home.tsx` |
| ✅ | **Theme stored choice applied before first paint**; theme state made SSR-safe | No flash / layout shift (Core Web Vitals CLS), no hydration mismatch | `index.html`, `Layout.tsx` |
| ✅ | Google Search Console verification tag **kept** | Needed for Search Console | `index.html` |

Not changed: `vite.config.ts` output folder, `publish.ps1`, security headers / CSP. **No new packages** (only what `package-lock.json` already had).

**CSP:** the server's Content-Security-Policy (`script-src 'self'`, `style-src 'self'`) blocks inline scripts and `style=""` attributes in HTML. Prerendered HTML would carry them, so the theme script is a file (`public/theme-init.js`) and static inline styles became utility classes (`.u-*` in `src/styles/app.css`). Dynamic chart styles stay: React sets them from JavaScript, which CSP allows.

---

## 3. Evidence

- `npm run build` → 6 pages prerendered, `sitemap.xml: 6 pages`.
- `.\scripts\seo-check.ps1` → **All SEO checks passed** (title, description, canonical, one H1, prerendered text, JSON-LD parses, verification tag; robots + sitemap).
- Headless Chromium on `vite preview` + local API: every page shows the right title/canonical/robots; client navigation updates them; `/nope` → `noindex`; **0 console errors, 0 failed requests, no hydration warnings**.
- **Real server** (`Xpact.Api`, Production, `--webroot frontend/dist`): `/`, `/docs`, `/docs/`, `/validator/`, `/benchmarks` each return their own title + canonical; `/sitemap.xml`, `/api/health` 200; all 6 pages in Chromium: dark theme, **0 CSP / console errors**.
- Backend tests: 62 run, 43 pass, 19 fail — the **same 19 fail on unchanged `incremental-test`** (native `xpact.dll` not built on this PC: validate calls return `error`). New `SiteFallbackTests`: 6/6.

⚠️ Limits: `/benchmarks/` has only ~540 chars in the prerendered HTML because its numbers come from the API after load (Google will still see them when it renders JS). `lastmod` comes from the last git commit of each page's source file.

---

## 4. Research summary (2026-11-29)

| Topic | Finding | Used |
|---|---|---|
| JavaScript SEO | Google can render JS but recommends SSR/prerender; avoid soft 404s in SPAs; use History API URLs | ✅ prerender, noindex 404 |
| SoftwareApplication schema | Rich result needs `offers.price` + rating/review; ratings must be real | ✅ schema without fake rating |
| Sitemaps | Google ignores `changefreq`/`priority`; uses `lastmod` only when accurate | ✅ |
| 2026 core updates (March, May) | Helpful-content signals are part of core ranking; authority, complete and fresh content, real evidence win; scaled thin content loses | ✅ honest content, evidence links |
| AI Overviews / llms.txt | Google says llms.txt and "AI chunking" have no effect; AI features use the normal index | ❌ not added (no value for Google) |
| Competitors for "online XML validator" | Liquid Technologies, CodeBeautify, MiniWebtool, Localizely, XConvert… mostly well-formedness checkers | → compete on evidence (W3C + Expat comparison) and the developer angle |
| Claude Code SEO skills | `AgriciDaniel/claude-seo` (largest), `Bhanunamikaze/Agentic-SEO-Skill`, `davila7` SEOAgent | ❌ not installed (owner rule: ask before new packages); `seo-check.ps1` covers the checks we need |

Sources: [Google JS SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) · [Fix Search JS problems](https://developers.google.com/search/docs/guides/fix-search-javascript) · [SoftwareApplication](https://developers.google.com/search/docs/appearance/structured-data/software-app) · [Sitemaps lastmod](https://developers.google.com/search/blog/2023/06/sitemaps-lastmod-ping) · [May 2026 core update](https://searchengineland.com/google-may-2026-core-update-rolling-out-now-478430) · [llms.txt no effect](https://www.searchenginejournal.com/what-googles-new-ai-guide-actually-debunks-and-what-it-doesnt/575497/) · [claude-seo](https://github.com/AgricIDaniel/claude-seo)

---

## 5. claude-seo audit (installed 2026-11-29, v2.6.3, `~/.claude/skills/seo*`)

Run: `bash scripts/seo-audit.sh` (preview on `127.0.0.1:4173`) → JSON results in a temp folder (`SEO_AUDIT_OUT`).

| ✅ | Check | Result |
|---|---|---|
| ✅ | Sitemap discovery (local) | `sitemap.xml` found and valid, named in `robots.txt` |
| ❌ | Sitemap discovery (live) | **404**: the live site is still the old version; submit after deploy |
| ✅ | robots.txt reachable | pass |
| ✅ | llms.txt | added `public/llms.txt` → pass (Google ignores it; Lighthouse checks it) |
| ⚠️ | Unknown URLs | return **200** (index.html fallback) = soft 404. Page sets `noindex` in the browser; a real 404 needs a **server** change (`MapFallbackToFile` → only for known routes). Not done here: one problem per PR; follow-up issue. |
| ✅ | Live HTTPS / TLS / HSTS / CSP / http→https (308, 1 hop) | pass |
| ⚠️ | Live `X-Content-Type-Options` | sent twice (`nosniff, nosniff`), Low. Server/proxy config, not changed |
| ℹ️ | AI crawler groups, Content-Signal, Markdown delivery | optional, not added |

## 6. Theme

Dark is the default for new visitors (`index.html` `<html data-theme="dark">`, `Layout.tsx` start state). A saved choice (Light / Auto) still wins. Verified: `data-theme=dark`, button "☾ Dark", 0 console errors.

---

## 7. Next steps (cannot be done in code)

- [x] Changes moved into `website/frontend/` (one focused PR into `incremental-test`, not `main`).
- [ ] Search Console: submit `https://xpact.bsharp.se/sitemap.xml`, run URL Inspection on `/` and `/validator/`, request indexing.
- [ ] Links: README of the GitHub repo → website; post the W3C conformance write-up where XML developers read (Stack Overflow answers, dev.to, Reddit r/programming); link from bsharp.se.
- [ ] Content pages from `googleSearch.txt` (`/xml-errors`, `/xml-compliance`) – each with real, original material.
- [ ] Add an `og:image` (1200×630 PNG) for share previews.
- [ ] After 4–8 weeks: read Search Console queries, improve titles with low click-through.

Nobody can guarantee position #1; this gives Google everything it needs to index and understand XPact. Ranking then depends on links and time.
