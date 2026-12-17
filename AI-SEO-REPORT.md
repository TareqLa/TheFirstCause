# AI Search Optimization — whygodexists.org

Date: 2026-12-17 · Scope: technical SEO, AI crawler access, structured data, performance.
The book text was not touched (see section 6). Nothing here is live yet: it all applies after the next upload (see "Deploy").

---

## 1. What I found

The site was already in good technical shape: every page has a canonical URL, a complete hreflang cluster (10 languages + x-default), a meta description, Open Graph images, a sitemap with 301 URLs, an `llms.txt`, and no broken internal links. All the bots we tested (Googlebot, Bingbot, ClaudeBot, OAI-SearchBot, PerplexityBot) got HTTP 200 from the live site.

The gaps:

| # | Problem | Impact |
|---|---|---|
| 1 | **No structured data on the 60 station pages** (6 stations × 10 languages) or the 10 resource pages. The six stations were not linked to each other or to the journey as a whole in machine-readable form. | AI systems and Google could not tell that the stations are parts 1–6 of one work, who wrote it, or that the translations belong to the German original. |
| 2 | **130 question pages used `QAPage`** markup. That type is for forums where users post their own answers. Answers written by the site belong in `FAQPage`. | Wrong type, so Google can ignore it or treat it as a markup error. |
| 3 | **Text invisible without JavaScript.** Nearly every text block (`.reveal`) started at `opacity: 0` and only appeared through JavaScript. With JS off, e.g. on `kapitel-5.html`, 0 of 55 blocks were visible. | The text was in the HTML, so text crawlers could still read it. But readers and renderers without JS saw an almost empty page. |
| 4 | **CSS, JS, sitemap, llms.txt and robots.txt were sent uncompressed.** (HTML was already gzipped by IONOS.) `sitemap.xml` is 427 KB. | Slower first load and slower crawling. |
| 5 | **The starfield animation ran the whole time** someone read a chapter, even after its header had scrolled out of view: up to ~5.6 ms per frame. | Wasted CPU and battery on phones, and worse responsiveness (INP). |
| 6 | **robots.txt was a bare "allow all"** and named no AI crawlers. | It worked, but nothing showed a deliberate policy, and there was no reference to the AI-readable files. |
| 7 | **No full-text file for language models.** `llms.txt` only listed links. | An AI tool needed 6 separate page fetches to read one journey. |
| 8 | Minor issues, left for your decision (section 7): 54 titles over 70 characters, 57 meta descriptions over 165 characters, and on 40 pages a heading jump from h1 to h3 (inside the station markup). | Small. Titles and descriptions get cut off in search results. |

## 2. SEO improvements implemented

- **Font preload** for the headline font (`cormorant-garamond-600.woff2`) on all 274 non-Hindi pages. The H1 is the largest visible element (LCP), so it can now render sooner. Hindi pages use a different headline font, so they don't get this preload.
- **Cache-busting**: all CSS/JS links now use `?v=20261217a` (previously a mix of `20261214f` and `20261214n`), so returning visitors get the new files right away.
- **Checked and found correct, so left unchanged**: canonical URLs (each equals its own URL), hreflang clusters (symmetric, with x-default, matching the sitemap), sitemap (valid XML, 301 URLs, all files exist, no `noindex` pages listed), and `noindex` on Impressum/Datenschutz.

## 3. AI crawler improvements implemented

- **robots.txt** (your decision: search + training bots allowed). There is an explicit, commented policy: a `*` group plus 18 named groups, each with `Allow: /`:
  - Search engines: Googlebot, Bingbot, Applebot.
  - AI search/answer bots: OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, DuckAssistBot, MistralAI-User.
  - AI training bots: GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot, Meta-ExternalAgent, Amazonbot.
  - Nothing is disallowed, and CSS/JS/fonts stay crawlable. The sitemap line is kept. Python's robots parser confirms access for every bot listed.
- **llms-full.txt** (your decision: verbatim copy): one file per language (`/llms-full.txt` for German, `/en/llms-full.txt`, … `/tr/llms-full.txt`). Each holds the six stations as plain Markdown, in order, with each station's URL.
  - Built by `tools/build-llms-full.py`. Re-run it after any text change; `--check` only verifies.
  - Verified in both directions: 3,237 text segments, 0 not found on the pages; 3,267 page elements, 0 missing from the files.
- **llms.txt**: the existing text is unchanged. A "Full text" section now links all 10 llms-full files. All 312 URLs in it exist, and all 301 sitemap pages are listed.

## 4. Semantic and structured-data improvements implemented

Built by `tools/build-jsonld.py`, which is safe to re-run. Every indexable page (301) now has one linked JSON-LD graph:

- **WebSite** per language, with **publisher/author = Person "Tarek Lafi"** (your decision, the same as the Impressum).
- **The journey as a whole** (`CreativeWork`, one per language) with `hasPart` → the six stations in order.
- **Each station page** has an `Article` with `position` 1–6 and `isPartOf` → the journey. It also carries the headline (its H1), the description, the OG image, the author, `dateModified` (from git history) and `wordCount` (counted from the page).
- **Translations are linked to the German original** (`translationOfWork` / `workTranslation`). This states in machine-readable form what the footer says: the German is the original.
- **WebPage / CollectionPage** on every page. Question pages also get `relatedLink`s to their related questions and their station (taken from the links already on the page).
- **BreadcrumbList** on 291 pages (Home → page, or Home → Questions → question).
- **QAPage → FAQPage** on 130 question pages. The question and answer texts are unchanged.
- Results: 522 JSON-LD blocks, all valid JSON. The types match the visible content. There are no invented dates, ratings, credentials or claims, and no `datePublished` (no reliable source for it).

## 5. Performance improvements

| Change | Effect |
|---|---|
| gzip in `.htaccess` for CSS, JS, SVG, XML, TXT, JSON (all wrapped in `IfModule`, so a missing module cannot cause a 500 error) | Homepage CSS+JS **157 KB → ~38 KB**; chapter CSS+JS **125 KB → ~29 KB**; `sitemap.xml` **427 KB → ~32 KB** (expected; measured locally with gzip, Apache not available here) |
| Starfield pauses when its header is off-screen or the tab is hidden | 0 frames drawn while reading (was ~30/s, up to 5.6 ms each); it resumes when you scroll back up |
| No-JS fallback: `@media (scripting: none)` shows all `.reveal` blocks and the hero titles | `kapitel-5.html` without JS: 55/55 blocks visible (was 0). With JS on, the animations are unchanged |
| Headline font preload | The H1 font starts loading with the HTML instead of after the CSS |
| Cache rules for webp/png/gif/ico; `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Vary: Accept-Encoding` | Better caching and safe security headers |

Already fine, so left alone: `font-display: swap` on all fonts, scripts at the end of the body, and CLS 0.008 on the homepage.
Not measured: real Core Web Vitals on the live server. Measure them after upload with PageSpeed Insights.

## 6. Confirmation: the book was not changed

- A script compared every one of the 304 HTML files with the last commit (`a9e5efb`). **Everything after `</head>`, which holds all visible text, the six stations and every translation, is byte-identical** apart from the `?v=` version strings.
- Inside `<head>`, the only changes are the JSON-LD blocks, the font preload line and the version strings.
- The CSS/JS changes only affect *when* text becomes visible and the starfield animation, never what the text says.
- The `llms-full.txt` files are word-for-word copies, verified automatically in both directions.
- No new visible content was created: no articles, FAQs, glossary, explanations or translations.

## 7. Recommendations that need your approval

**Content (new visible text, so nothing is done until you say yes)**
1. **Sources for the empirical claims** in stations 2, 3 and 5 (Big Bang, thermodynamics, fine-tuning, DNA). AI systems prefer to cite pages that cite sources. One option is a "Belege & Quellen" page, or small source notes under the stations. The book text itself would stay unchanged.
2. **"About the author / about this journey" page**: who wrote it, when, and why. It would help both Google's E-E-A-T signals and AI systems judge the source.
3. **`en/signs.html` exists only in English.** Translate it into the other 9 languages, or keep it English-only. If it stays English-only, one line in `llms.txt` should say "every page except Signs exists in 10 languages".

**Metadata (search-result text, not book text, but visible in Google)**

4. **Shorten 54 titles over 70 characters and 57 meta descriptions over 165 characters** (all 10 languages). Google cuts them off. I'd suggest the new wording for you to approve per language.

**Markup inside the stations (same words, different HTML tag)**

5. **Heading jumps h1 → h3** in stations 2 and 4 and their question pages (40 pages). The "Erster Punkt …" headings are `<h3>` with no `<h2>` above them. Changing them to `<h2>` while keeping the look would help accessibility and outline-based AI parsing, but it touches the station markup, so it's your call.

**Technical (no content change, just your OK)**

6. **HSTS header** (`Strict-Transport-Security: max-age=31536000`). All traffic is already forced to HTTPS. HSTS makes browsers skip the insecure first request.
7. **Shrink the font files** to the needed character sets. The Cormorant files are ~64 KB each, and a chapter page loads ~540 KB of fonts.

**Actions only you can take (accounts)**

8. Submit `sitemap.xml` in **Google Search Console** and **Bing Webmaster Tools**. Bing's index feeds ChatGPT search and Copilot.
9. After uploading, send an **IndexNow** ping (the key file is already on the server; see `INDEXNOW-ANLEITUNG.txt`) so Bing, Yandex and others recrawl the 301 pages right away.

## Deploy

Upload via FileZilla into `/public`, with "Force showing hidden files" on so `.htaccess` is included:
- all `.html` files (all 304 changed: JSON-LD, preload, version string)
- `.htaccess`, `robots.txt`, `llms.txt`
- `llms-full.txt` (root) + `llms-full.txt` in each of `en es pt fr it hi da sv tr`
- `css/style.css`, `js/main.js`

After the upload, these should all hold:
- `curl -sI -H "Accept-Encoding: gzip" https://whygodexists.org/css/style.css` shows `content-encoding: gzip`.
- Every page still loads.
- https://search.google.com/test/rich-results finds Article/Breadcrumb/FAQ on e.g. `/kapitel-1.html`.
- https://validator.schema.org/ shows no errors.

Reusable tools: `tools/build-jsonld.py` (structured data) and `tools/build-llms-full.py` (full-text files, `--check` to verify). Re-run both after any page change.
