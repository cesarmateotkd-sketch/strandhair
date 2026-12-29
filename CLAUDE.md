# Strand — Project Context for Claude Code

## What This Is
**Strand** (`hairtypequiz.hair`) is a static hair care site on GitHub Pages, proxied through Cloudflare. It has two main functions:
1. A **hair type quiz** (1A–4C) that outputs a personalized product routine with Amazon affiliate links and YouTube tutorial cards
2. A **blog** of 56 SEO-optimized posts on natural, curly, coily, and wavy hair (routines by type, technique guides, evidence-led product roundups)

Monetization: Amazon Associates affiliate commissions + Google AdSense (not applied yet; the gate is traffic only, ~100 daily sessions; ~14/day as of Oct 2026).

---

## Repo Structure

```
/
├── index.html              # Main quiz page (self-contained, ~1400 lines)
├── about.html, privacy.html
├── wash-day-checklist.html # Public 4C Wash Day Checklist landing page (indexed)
├── checklist.html          # Signup thank-you page (noindex) — a view = an email signup
├── checklist-4c-wash-day.html # Printable checklist (noindex)
├── 404.html
├── favicon.svg             # Branded SVG favicon (espresso bg, caramel italic "s")
├── robots.txt              # Allow all crawlers
├── sitemap.xml             # 62 URLs; submitted to GSC as the non-www URL
├── CNAME                   # hairtypequiz.hair
├── fonts/                  # Self-hosted WOFF2 (see Fonts below for exact filenames)
├── images/                 # OG/pin images (1000×1500 PNG), named og-[slug].png
├── js/
│   └── quiz.js             # 50KB — lazy-loaded on first quiz interaction only
├── blog/
│   ├── index.html          # Post listing with category filter + featured "Latest" card
│   └── *.html              # 56 posts
└── .claude/
    ├── settings.json       # Permission allow rules (committed)
    ├── skills/             # frontend-design, ga-report, plus third-party marketing and SEO skills
    │                       #   (see .claude/skills/THIRD-PARTY.md; run /seo setup once per session before /seo)
    ├── agents/             # Claude SEO audit subagents
    └── claude-seo/         # Claude SEO runtime scripts (its .venv is gitignored)
```

List current posts with `ls blog/*.html`; the blog index is the canonical ordered list.

---

## Technical Architecture

### Fonts
- **Self-hosted** in `/fonts/`. The exact filenames are `cormorant-garamond-normal.woff2`, `cormorant-garamond-italic.woff2`, and `dm-sans.woff2`. **Use these names.** Until Oct 26, 2026, 25 pages referenced `cormorant-normal.woff2` / `cormorant-italic.woff2`, which 404, so headings silently fell back to a generic serif.
- Preloaded via `<link rel="preload">` in `<head>`
- Inline `@font-face` with `font-display: optional` (no CLS from font swap). Because of `optional`, a missing font fails silently: check `document.fonts` status when testing.

### JavaScript
- **Quiz logic** (`js/quiz.js`, 50KB) lazy-loads on first user interaction with `.hair-card`
- A 1.6KB inline stub in `index.html` handles the load queue, URL param auto-load (`?type=3B`), and nav/FAQ toggling
- Pattern: `_loadQuiz(cb)` queues callbacks until quiz.js is ready, handles rapid successive clicks correctly

### Analytics tags
- GA4 (G-WZFESSQ350), Google Ads (AW-980643963), GTM (GTM-KCVJS3MM), Meta Pixel (1528517258881779)
- **Deferred to first user interaction** (mousedown, keydown, touchstart, scroll) with a 30-second fallback timer
- `gtag()` shim defined inline to queue events before the real script loads

### Content Security Policy
Live CSP (meta tag on every page):
```
default-src 'self';
script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://connect.facebook.net https://www.googleadservices.com;
style-src 'self' 'unsafe-inline';
font-src 'self';
img-src 'self' https: data:;
connect-src 'self' https://*.google-analytics.com https://analytics.google.com https://www.googletagmanager.com https://www.facebook.com https://connect.facebook.net https://www.googleadservices.com https://stats.g.doubleclick.net https://*.fbcdn.net;
frame-src https://www.googletagmanager.com;
object-src 'none';
base-uri 'self';
form-action 'self' https://*.list-manage.com;
```
`form-action` must keep `https://*.list-manage.com` or Mailchimp signups break. `upgrade-insecure-requests` is intentionally absent (Cloudflare handles HTTPS; in a meta tag it caused Chrome Issues warnings).

### CSS Color Palette
```css
--cream: #FAF7F2        /* page background */
--warm-white: #F5F0E8   /* section backgrounds */
--sand: #E8DDD0         /* hair-family background, borders */
--espresso: #3D2B1F     /* headings, dark sections, CTA buttons */
--caramel: #C4945A      /* decorative only — backgrounds, dark-bg text, hover states */
--caramel-text: #8B5E1A /* caramel for TEXT on light backgrounds (WCAG AA 4.5:1) */
--mocha: #7A5848        /* body/secondary text (was #8B6F5E, darkened for contrast) */
--muted: #6B5B53        /* meta text, descriptions (was #9B8B82, darkened for contrast) */
--sage: #7A8C7E         /* decorative only — do not use as text on light bg */
--blush: #E8C4B0        /* decorative borders */
--text: #2A1F1A         /* primary body text */
--green: #4A7C5F        /* unused in CSS, kept for reference */
```

**Key rule:** `--caramel` (#C4945A) is only 2.6:1 on cream — use `--caramel-text` (#8B5E1A) for any text on light backgrounds. `--caramel` is fine on `--espresso` backgrounds (4.9:1).

### ARIA / Accessibility
Hair grid structure (passes `aria-required-children` + `aria-required-parent`):
```html
<div class="hair-grid" role="list">
  <div class="hair-family">           <!-- no role, transparent -->
    <div class="family-label">...</div>
    <article class="hair-card" role="listitem">...</article>
  </div>
</div>
```

### Heading Order
```
h1 (hero)
  h2 (how it works)
    h3 (steps)
  h2 (hair type selector)
  h2 (results — hidden until interaction)
    h3 (share strip)
  h2 (about)
    h3 (quick reference)
      h4 (type items)
  h2 (FAQ)
    h3 (FAQ questions)
  h2 (blog section)
footer
  h3 (Explore, Hair Types) ← was h4, fixed
```

---

## Infrastructure

### Hosting
- **GitHub Pages** — `main` branch, custom domain `hairtypequiz.hair`
- **Cloudflare** proxy in front (orange cloud enabled)
  - Cache Rule: `/fonts/*`, `/js/*`, `/images/*` + `/favicon.svg` → 1-year Edge + Browser TTL
  - Handles HTTPS, compression, CDN
  - Known minor issue: `www.` redirects to `http://` then `https://` (two hops). A Redirect Rule `www.*` → `https://hairtypequiz.hair/${path}` would fix it.
- Extensionless URLs (e.g. `/blog/loc-method-beginners-guide`) serve the page with 200; canonical tags point to the `.html` URL and Google honors them.

### Branch Strategy
- `main` — production (every push deploys)
- Work happens on `claude/*` branches. Site changes are previewed (desktop + mobile screenshots) and merged to `main` only after owner approval.

---

## SEO & Analytics

### What's Set Up
- **GA4** property 533457768 (G-WZFESSQ350). Read it with the `ga-report` skill (`.claude/skills/ga-report`).
- **Google Search Console**: domain property `sc-domain:hairtypequiz.hair`. The GA service account has Full User access; Search Console API is enabled in Cloud project 946942643975. Requests to `searchconsole.googleapis.com` are authenticated by a proxy network secret (no key in code).
  - **API reads work** (search analytics, sitemaps list, URL inspection).
  - **API writes don't**: submitting/deleting sitemaps fails because the proxy decodes the `%2F` the API needs in the path, and Google offers no indexing-request API. The owner does these in the Search Console app.
- **Sitemap**: the submitted one is `https://hairtypequiz.hair/sitemap.xml` (non-www). The old www sitemap (last read June 2026) was the reason 21 pages went undiscovered for months.
- GSC alerts: enabled for manual actions + coverage issues
- Amazon Associates: tag `strand01-20` on all product links (search-URL format `amazon.com/s?k=...&tag=strand01-20`)
- Google AdSense account meta tag on all pages (pending traffic threshold)

### IndexNow (Bing, Yandex, Seznam; set up Nov 19, 2026)
- Key file: `/550351eabd079cebf80844006cd035b7.txt` at the site root (contains the key). Don't delete or rename it.
- After any merge that changes pages, ping the changed URLs (Google does not use IndexNow; keep requesting indexing in GSC):
  `curl -s -X POST https://api.indexnow.org/indexnow -H 'Content-Type: application/json' -d '{"host":"hairtypequiz.hair","key":"550351eabd079cebf80844006cd035b7","keyLocation":"https://hairtypequiz.hair/550351eabd079cebf80844006cd035b7.txt","urlList":["https://hairtypequiz.hair/blog/..."]}'`
  200 or 202 means accepted. Submit only real, changed URLs (no bulk re-pings of unchanged pages).

### Indexing routine
- The owner can request ~10 indexings/day in the Search Console app. Prioritize by GA traffic and affiliate value.
- "Discovered/unknown" pages: request indexing. "Crawled — currently not indexed" pages: Google read them and passed, so re-requesting doesn't help; they need content changes (differentiate or merge). As of Oct 25: 4A routine, how to wash 4C, protective styles, how to find your hair type, scalp care, baggy method. Nov 7: all but "how to find your hair type" got evidence tables and claim fixes; the owner requests indexing for them once.

### Analytics to-dos
- [x] `quiz_complete` and `affiliate_click` marked as GA4 key events by the owner (Nov 25, 2026; not retroactive, counts start that day)
- Per-placement Amazon Associates tracking IDs; monthly Associates CSV exports via a Google Drive folder
- Optional: Microsoft Clarity (needs CSP change, preview first), Bing Webmaster Tools

### Schema Markup
- `WebSite` + `FAQPage` + `Organization` on `index.html`
- `BlogPosting`/`Article` + `BreadcrumbList` (+ `FAQPage` on newer posts) on blog posts
- Pinterest Article Rich Pin meta tags on posts; Pinterest domain verified

### OG / Pin Images
All 1000×1500 PNG in `/images/`, named `og-[slug].png`. The OG image doubles as the pin Pinterest uses when a reader saves the post.

---

## Email
- **Mailchimp** form on 54 pages: `https://hair.us10.list-manage.com/subscribe/post?u=d1b239b37b6c1105dd901b721&id=4220e3e234&f_id=0046e0e1f0`, with the honeypot field `b_d1b239b37b6c1105dd901b721_4220e3e234`.
- Lead magnets (Nov 22): the **4C Wash Day Checklist** (`/downloads/4c-wash-day-checklist.pdf`) and the **Waves & Curls Wash Day Checklist** for 2A–3C (`/downloads/waves-curls-wash-day-checklist.pdf`). Both are one-page PDFs built from the same step list as `/wash-day-checklist.html`; keep the three in sync. The quiz shows the matching one on 2A–4C results and stores `strand_type` in localStorage; `/checklist.html` offers both and puts the match first. Never invent another lead magnet. (Three posts promised a nonexistent "Hair Type Cheat Sheet" and posted to a placeholder list until Oct 26.)
- A signup = a view of `/checklist.html` (thank-you page), which links to both PDFs. After any form change, the owner sends one test signup.
- **Status Nov 10, 2026:** Mailchimp **Free plan** (250 contacts, 500 sends/month, 250/day; no automations and no scheduling). The "Welcome new contacts" automation can't run on Free (paused since May 2), so there is no welcome email; the thank-you page delivers the checklist instead. The form's Success step now redirects to `/checklist.html` (owner set it Nov 10 and tested it). 6 bot signups (immenseignite.info x3, dpostools.shop, scolumb.us, mail.ru) and the owner's test were archived. A one-off catch-up email with the PDF went to 13 subscribers on Nov 10 (1 hard bounce, 1 unsubscribe); 11 active subscribers after it.
- **Mailchimp API key** is saved as a network secret for `us10.api.mailchimp.com` (Basic auth). Through it Claude can read members with join dates, archive contacts, build campaigns, send tests and send (only on the owner's "yes"), and read reports. It can't change the form's redirect or resume journeys. The Intuit Mailchimp connector only reads reports and drafts campaign plans.
- Sender: Free plan rewrites the Gmail From address to `aqwainquiries@251056031.mailchimpapp.com`; replies go to aqwainquiries@gmail.com. Email footers show the account's street address (CAN-SPAM); the owner may swap in a PO Box later.
- Watch for bot signups (several came in on Sep 7 at the same second); archive them only with the owner's OK.
- Signup blocks by post (owner, Nov 22): the 9 wave/curl posts (2B, 2C, 3A, 3B, 3C routines, 3B vs 3C, curly girl method for wavy hair, wavy routine, best diffusers) offer the Waves & Curls checklist and set localStorage `strand_cl=wc` on submit; type 4 and general posts keep the 4C block. 1A–1C quiz results get no signup (owner's choice).

---

## Common Tasks

### Adding a new blog post
1. Copy the most recent roundup post as a template (correct font filenames, quick picks, CSP)
2. Update: title, description, canonical URL, OG tags, schema (headline, datePublished, dateModified, FAQ)
3. Add to `sitemap.xml` (and bump home/blog `lastmod`)
4. Add to `blog/index.html` as the featured "Latest" card (demote the previous one)
5. Add a card to the `index.html` blog section and bump "View All N Articles"
6. Cross-link from 2–3 relevant existing posts (Related Reading + an in-text link)
7. Create the pin/OG image (1000×1500) at `/images/og-[slug].png`
8. Preview on a `claude/*` branch → owner approval → merge to `main`
9. Owner requests indexing in GSC and posts the pin

### Updating quiz product data
All product routines live in `js/quiz.js` in the `routines` object, keyed by hair type (e.g., `"3B"`). Each routine has steps with `step`, `why`, `products[]`, and `videos[]` arrays.

### Deploying changes
Merge the approved branch into `main` and push. GitHub Pages deploys in about a minute. Cloudflare caches fonts, JS, and images for 1 year: if updating an existing font, JS, or image file, rename it or append `?v=2` to bust the cache (new filenames are fine).

### Pins via Canva
- Canva `create-design` makes good photographic pins but check: (1) apostrophes — some Canva display fonts draw ’ as an acute-looking wedge; straight `'` renders cleanly; (2) size — resize to custom 1000×1500; (3) export PNG and compress (a 256-color quantize took 1.3 MB → 440 KB with no visible change).
- Canva requires showing the owner a preview before committing edits.

---

## Planned: Automated Content Pipeline ("CEO system")
**Not built. Don't build the approval queue until the owner says "start the queue."**
- The owner runs everything from an iPhone (Claude app + Safari).
- A "CEO" Claude session the owner chats with, which starts helpers as needed: **Analyst** (GA4 + GSC), **Strategist** (vidIQ, Firecrawl search + research papers, Semrush when available), **Creator** (articles, pins via `frontend-design` or Canva).
- A mobile approval-queue page where the owner approves/edits/rejects items; a scheduled **Publisher** posts only approved items: Pinterest 1–3 pins/day, Facebook ~3 posts/week (following the Meta rules below).
- A weekly analyst report. Time zone: America/New_York.
- Tokens pending: Pinterest developer app (scopes boards:read, pins:read, pins:write, user_accounts:read; network secret for api.pinterest.com; expires every 30 days — needs a renewal reminder) and a long-lived Meta Page token (pages_manage_posts, pages_read_engagement, pages_show_list, read_insights; network secret for graph.facebook.com).
- First manual run: Post 55 (Oct 25–26, 2026): GSC/GA gap analysis → vidIQ + Firecrawl validation → PubMed evidence → article + pin → preview → deploy.

### Connectors status (Oct 2026)
- Working: GA4 and Search Console (via proxy), Gmail, Google Drive/Docs/Sheets/Calendar, Canva, Firecrawl, vidIQ, GitHub, Parallel Search (connected Nov 25; free web search and fetch, the first fallback when Firecrawl credits run out).
- **YouTube (Nov 25, 2026):** channel Strand Hair `@strandhair` (UCVoFflPo_CMjQB06zjxoJmg), connected to vidIQ. Faceless "myth vs research" Shorts, 2–3 a week; Claude scripts and builds, the owner reviews and uploads (never upload without the owner's yes). Pillars: myths vs research, the minimal routine, know your hair (type and porosity). Shorts can't carry clickable links, so they point to a long hub video and the bio link (`?utm_source=youtube`). Embed videos on the matching site pages.
- Blocked: Semrush (out of API units), Ahrefs (connection not finished). Firecrawl can't read Pinterest's newsroom/trend report.

---

## Content

### Roadmap (from the original list, all published)
4A routine, hair porosity test, scalp care, TWA hairstyles, best leave-ins for 4C, wavy routine for beginners. Pick new topics from GSC query gaps + GA clicks + vidIQ/Pinterest demand rather than a fixed list.

---

## Open Items (as of Nov 19, 2026)
Start here in a new session. Update this list as items close.

- [ ] **Weekly cycle Dec 28 (run Dec 29; the routine was stopped over usage credits and is off):** GSC Dec 21–27 146 impressions (from 153), 0 clicks, avg pos 50.8 (from 38.3): recovery stalled. 60/63 indexed (twist-out, TWA and rice water crawled-not-indexed). GA4 15.0 real sessions/day, Pinterest 33 sessions (from 19), 43 quiz_complete (12 from a probable crawler, 27 from Pinterest), 22 Amazon clicks (4 quiz, 18 blog). December core update ended Dec 18; E16 blanket hold ends, but leave the five pages edited Dec 24 (E18) alone until Jan 21, and a January 2027 core update is pre-announced. E8 no change; E14, E16 can't tell. Owner: choose how the weekly routine runs; check Manual actions + Security issues; request indexing for rice water. AdSense: not yet.
- [ ] **Weekly cycle Dec 21:** GSC Dec 14–20 131 impressions (from 89), 0 clicks, avg pos 34.0 (from 56.9): a small first recovery, still far below November. 62/63 indexed (rice water now crawled-not-indexed; E17 evidence pass planned as a preview). GA4 14.6 real sessions/day, Pinterest 19 sessions (from 7), Google organic 0, 15 quiz_complete, 0 affiliate clicks. E7 win; E3 partly; E6 no change; E9–E13 can't tell. E16 hold ends Dec 21. AdSense: not yet.
- [ ] **Weekly cycle Dec 14:** GSC Dec 7–13 82 impressions, 0 clicks, avg pos 58.5 (Nov 30–Dec 6: 113, 1, 62.8): the collapse continues a second week. 63/63 indexed, 20 crawled Dec 10–14. GA4 8.9 real sessions/day, 13 quiz_complete, 3 affiliate clicks. E1, E2, E4 graded can't tell (confounded). E16 hold stays to Dec 21. Owner: still check Manual actions + Security issues in GSC (the only checks the API can't do). AdSense: not yet.
- [ ] **Weekly cycle Dec 7:** Google impressions collapsed from Nov 30: week 3,316 → 99, clicks 15 → 1, avg pos 18.9 → 62.4, every page at once. All 63 sitemap URLs indexed (URL inspection), robots/canonicals fine, so it is ranking, not indexing; likely the pre-announced December core update, cause unconfirmed. Owner: check Manual actions + Security issues in GSC. E16: no edits to ranking pages until the update ends (Dec 21 earliest); outreach and link magnets continue. E5 (guide) can't tell. 5 diagrams live Dec 7 (main aa2f039). AdSense: not yet.
- [ ] **Weekly cycle Nov 30:** GSC Nov 22–28 3,215 impressions (+36%), 15 clicks, avg pos 19.2 (from 23.5). 48/63 indexed (myths page still crawled-not-indexed). Low and high porosity guides fell to pos ~60 after repeated rewrites/retitles: hold both unchanged until Dec 21. Quiz exact links (E8) live since Nov 23: 10 affiliate clicks per 11 quiz completions Nov 23–29. E14 live Nov 30 (merge 1788762): quiz routine boxes on 3C, 3A, 3B vs 3C and 4C growth pages, deep links from posts scroll to the routine, homepage "Real review data" badge → "Ingredient-checked picks". AdSense: not yet (11.1 real sessions/day).
- [ ] **Weekly cycle Nov 23:** GSC Nov 15–21 2,367 impressions (+22%), 10 clicks, avg pos 23.5. 45/62 indexed; 4A, protective styles, scalp care, baggy and wash-day-checklist still show pre-upgrade crawl dates (owner requests indexing). Quiz exact links + 5 product swaps in preview (E8). Next: protein treatment evidence pass ("how often should i do a protein treatment on 4c hair", pos 6.6).

- [x] **Nov 22: hair myths hub + wash page merge (live).** `blog/hair-myths-vs-evidence.html`: 34 claims, each with PubMed sources and a verdict, row anchors (`#float-test` etc.) for outreach to cite; featured "Latest" on the blog. `how-to-wash-4c-hair` (crawled-not-indexed, 0 impressions) folded into `4c-hair-care-routine` (#research table + #wash-day); the old URL is a meta-refresh stub with canonical to the routine, out of the sitemap, 23 internal links repointed. Owner: a Cloudflare 301 for `/blog/how-to-wash-4c-hair*` would be cleaner. Unsourced 70–80% shrinkage numbers removed from the 4C routine. Gmail labels `Strand/*` (Outreach, Needs reply, Sales and affiliates, Email list, Google and SEO, Tools and accounts); a twice-daily inbox scan task labels new mail and drafts replies (never sends).

- [x] **Nov 19 evidence passes (live):** low porosity, high porosity, best gels and hot oil pages got answer-first intros, "What research shows" tables and claim fixes. Product ingredient lists were checked against brand/retailer pages: Aunt Jackie's Don't Shrink is carbomer-based (flaxseed added), Kinky-Curly Curl Custard holds with pectin + agave, Uncle Funky's Curly Magic has no agave or acrylates, Pattern Strong Hold lists PVP + sea moss/aloe/chia, OGX Argan Oil of Morocco is mostly silicone. Check ingredient claims this way for every roundup. Next passes: protein treatment, pre-poo, castor oil, LOC method.
- [x] **Nov 19 page-1 quick wins (live):** 3C low porosity section, 4C growth claim fixes, 3B vs 3C table, 2B products box, FAQs on Post 57 and silk press, gels/3C internal links, homepage routine links, 8 stale sitemap lastmods fixed.
- [x] **Author byline (live Nov 19):** "By César, founder of Strand" with initials badge on all posts, Person author schema, About author section (`about.html#author`).
- [x] **Indexing Nov 19:** sitemap resubmitted (61 URLs read, old www sitemap gone); IndexNow set up (see SEO); owner requesting ~10/day from the priority list (day 1 done).
- [ ] **Outreach (Nov 19):** pitches sent from the owner's Gmail to Hair Is Curly (editorial@), Curl Warehouse (hello@, paid post), Quicksilver Hair (joli@), CurlsBot (info@); guest article "Does 4C hair grow slower?" submitted to Naturally You! Feedspot listing submitted by the owner (Nov 25). Follow up once on Nov 26. hello@hairtypequiz.hair only forwards (Namecheap); it can't send until the owner adds it as a Gmail "Send mail as" alias.
- [x] **GA4 `hair_type` custom dimension** registered Nov 19 (collects from that day).
- [x] **Email signups fixed (Nov 10):** thank-you redirect set and tested, catch-up email sent to 13, bots archived (see Email).
- [x] **Quiz-results signup box (live Nov 10):** the checklist signup after step 1 on 4A/4B/4C results, a `sign_up` GA event (`method: quiz_results`), `/checklist.html` loading analytics immediately, and `js/quiz.js?v=4`. GitHub Pages skipped the merge build once; a small follow-up commit (sitemap lastmod) triggered it.
- [ ] **Owner: request indexing** for the 5 pages upgraded Nov 7 (how-to-wash-4c-hair, scalp-care-routine-natural-hair, baggy-method-natural-hair, protective-styles-for-natural-hair, 4a-hair-care-routine) and the 5 retitled in `titles-nov7` (3C and 2B routines, hot oil, best gels, pre-poo). Claude checks their status at the weekly GSC review.
- [ ] **GSC check Nov 10:** 40 of 61 indexed. Wash-and-go, twist-out and curly-girl-method-wavy-hair dropped to crawled-not-indexed and got evidence tables Nov 11 (wash-and-go live; the other two in preview). Post 57 is discovered-not-indexed (owner requests it first). The old www sitemap is still listed (owner removes it). Weekly impressions 1,108 (Oct 20–26) to 1,653 (Nov 3–9); clicks 3–6 a week.
- [x] **"How to find your hair type"**: live Nov 10, indexing requested by the owner. Was: preview Nov 10 on `claude/strand-relay-checklist-u02l61`. Differentiated from the homepage quiz as "what research shows": mixed-pattern section, evidence table (PMIDs 41928381, 18078200, 27019510, 28570555, 11050586), unsourced shrinkage/rarity claims removed. After merge: owner requests indexing.

- [ ] **Post 57: best curl creams for type 4 hair**: live Oct 27 (`blog/best-curl-creams-4c-hair.html`). Fact-check fixes on `claude/post57-factcheck` (Curl La La has no flaxseed; survey and coconut-oil wording); then a `compliance` job. Owner: request indexing and post its pin. Analyst pick: curl creams convert best on the blog (0.40 Amazon clicks/view) and 185 GSC impressions for "best curl cream for 4c/4b/4a" land on the general `best-curl-creams-natural-hair` page at ~pos 36. Keep that page on "natural hair" broadly and cross-link the two.
- [ ] **Mobile table overflow (preview Nov 11):** 23 tables on 21 older posts were wider than an iPhone screen. They now stack into labeled cards under 640px (`table.m-stack`, a small `<style>` block before `</head>`, `data-label` on each cell); desktop unchanged. Re-audit with Playwright found 0 overflowing tables. Follow-up: unsourced shrinkage % rows in the 4C routine table and cuticle claims in the hair steamer table need an evidence pass.
- [ ] **Owner: request indexing for Post 56** (`silk-press-4c-hair-at-home`) in GSC and post its Canva pin.
- [ ] **Owner: Pinterest developer app token and Meta long-lived Page token** — still pending; the Publisher can't run without them.
- [x] **GSC check Oct 28**: 44 of 60 indexed (from 31 of 58 on Oct 25), including Posts 55 and 56. Still out: 7 discovered-not-indexed (ACV rinse, clarifying shampoos, heat protectants, co-washing, finger coils, breakage vs shedding, wavy routine), 3 unknown (bond builders, hair steamer, rice water), 6 crawled-not-indexed (4A routine, wash 4C, protective styles, scalp care, baggy method, wash-day-checklist). Sitemap last read Oct 25 (58 URLs; now 60) — owner to resubmit and remove the old www entry. Impressions +77% week over week (625 → 1,108), clicks flat at 4, avg position 36.2 → 35.0.
- [x] Oct 26–27: Post 56 live; low-porosity product links routed to Post 55; breadcrumb fixed on 17 older posts (it inherited the sticky flex `nav` styles).

## Growth Priorities (Current State)

### Done
- [x] 56 blog posts with affiliate links; quick picks on roundup posts
- [x] GA4 on all pages; ga-report skill
- [x] GSC verified; correct sitemap submitted (Oct 25, 2026); Search Console API reads connected
- [x] GSC alerts configured
- [x] OG images, FAQPage schema, BreadcrumbList
- [x] Internal link graph, blog section on homepage
- [x] Core Web Vitals — all green (PSI)
- [x] Robots.txt, 404.html
- [x] Mailchimp email capture with 4C Wash Day Checklist
- [x] Pinterest boards (5), Rich Pin meta tags

### In Progress / Next
- [ ] **Indexing**: work through unindexed pages ~10/day (see Indexing routine)
- [ ] **Backlinks**: the main ranking weakness (the site ranks ~#73 for "hair type quiz")
- [ ] **Near-page-1 posts**: tune titles/intros for "3b vs 3c", "does 4c hair grow slower", protein-treatment frequency, sulfate-free shampoo questions
- [ ] **"Crawled, not indexed" posts**: differentiate or merge
- [ ] **Pinterest**: 1–3 pins/day (Rich Pins active, confirmed Nov 25)
- [ ] **Apply for AdSense** when real sessions reach ~50/day (Nov 24: ~10/day excl. the Facebook crawler; the Monday cycle flags it). Ads only on pages without Amazon links (myths, hair type chart, typing guide, porosity test); needs CSP + EU/UK consent banner; preview first
- [ ] **Amazon Associates audit** — most clicks come from the quiz (45 of 63 Amazon clicks in 60 days)

### Monetization Stack
1. Amazon Associates (active) — affiliate commissions
2. Google AdSense (pending) — display ads once traffic threshold hit
3. Direct affiliate programs (future) — SheaMoisture, Mielle Organics, Cantu via ShareASale/Impact

---

## Owner Preferences & Feedback Log

Standing feedback from the site owner. Apply it without being reminded, and add new feedback here as it's given.

### Approval before anything goes out
- **Preview first, always.** Show designs, pins, ads, and site changes before posting or pushing. Site changes: screenshot desktop + mobile, wait for approval, then push.
- **Small fixes merge without asking (Nov 22, 2026).** Title/meta tweaks and claim corrections (removing or softening unsourced claims, fixing wrong product/ingredient facts) can go live directly; tell the owner afterward what changed. **Since Nov 23, only after `python3 scripts/check_pages.py` passes** (valid JSON-LD, head/body/article intact, no shrinkage, no lost styles, nothing changed outside the article), plus a rendered screenshot. If it fails, fix it or send a preview instead. Anything bigger (new sections, new pages, product swaps, design or quiz changes, anything sold) still gets a preview and the owner's MERGE IT.
- **Social posts are approved in batches.** Prepare 5–7 pins (image, title, description, link) per batch. Only pins marked approved in the queue get posted; scheduled runs never post unapproved items.
- **Use Opus for implementation work on the site** when the owner asks for changes to be made.

### Design direction
- Use the `frontend-design` skill (`.claude/skills/`) for any visual work: pins, ads, page changes.
- Avoid templated looks. The first serum ad (dark background, centered serif stack, fake button) was replaced by the "evidence ledger" design: paper/document feel, monospace data rows, structure that encodes real findings.
- Lead with evidence and science. That's the site's differentiator in articles, ads, and pins.
- Keep the brand palette (espresso / caramel / cream) and `--caramel-text` for text on light backgrounds.
- **Approved pattern: "Quick picks" block** near the top of roundup posts, plus a one-line "Best for + View on Amazon" summary under each product. Reference implementation: `blog/best-hair-growth-serums-natural-hair.html` (`.quick-picks`, `.qp-*`, `.card-summary`). The data column must come from the post's own content (evidence grade, hold level, heat stage, etc.); never invent ratings, and no dollar prices.
- **"Why this article" with every article preview (Oct 27, 2026).** Each preview of a post, outline or pin batch includes a short "Why this article" section: the SEO rationale (target phrase and intent; the GSC queries, impressions, position, clicks, date range and the page currently getting them; secondary phrases; the current top 5 and how this post differs; why this topic now; cannibalization risk and internal links; SEO title and meta with lengths), plus GA/Amazon data with dates, the audience, the evidence used and what's "not studied", what the free team suggested and what was kept or dropped, and open risks.
- **No star ratings, review counts, Amazon prices or "Amazon's #1 / bestseller" claims anywhere** (posts, quiz data, schema). Amazon's terms don't allow copied prices or ratings, and they go stale. Swept site-wide Oct 28, 2026. Use budget/premium wording for price; general category price ranges (e.g. steamer types, silk vs satin) are fine.
- **Evidence tables cite real studies** (PubMed links) and mark ungraded steps "not studied" rather than guessing. On mobile, wide tables stack into labeled cards (see `.ev-table` in `blog/best-products-low-porosity-hair.html`).
- **Pins (Oct 26, 2026):** for Post 55 the owner chose the Canva photographic creative over the hand-built `frontend-design` pin, and asked to use only that one. Offer a Canva option for future pins.

### Testing
- **Block analytics in test browsers.** Any Playwright/headless run against the site must abort all non-localhost requests first, or real GA4 events and Google Ads conversions fire.
- Don't submit test signups to the real Mailchimp list; ask the owner to send one.

### Copy & platforms
- **No comparisons between ethnic groups (Nov 21, 2026).** Don't compare growth rates, knots, water uptake or anything else by ancestry (e.g. "African vs Caucasian hair"). Describe study subjects by hair shape ("tightly coiled hair"), and say "no study has measured X by curl type" where that's the truth. Medical population facts (CCCA, traction alopecia, seborrheic dermatitis) and product/technique names (African Black Soap, African threading) are fine. General growth line: "Hair grows every month; breakage is why length doesn't show."
- **Outreach pitches (Nov 22, 2026):** the owner authorized Claude to send 3–5 vetted, free guest-post/resource pitches a week from their Gmail without asking each time, then report who was contacted. Never paid links or sponsored posts, at most one polite follow-up per site, no pitches to sites that charge, and nothing outside hair/beauty. Track every pitch in the outreach log. **Nov 24 update:** up to 10 a week, and nearby niches are allowed: salon and stylist blogs, beauty and skincare bloggers, curly-kids parenting blogs, dermatology-adjacent writers (pitch the myths page, the hair type chart and guest articles). Journalist-request platforms (HARO, Qwoted, Source of Sources): owner said skip for now. **Dec 3 update:** up to 20 a week ("ramp up outreach"), at most 10 per run; each pitch opens with one line on the editor's own recent post and offers one specific free article idea for their site, under 120 words; links in plain text without https:// (the Gmail tool turns https:// links into Google redirects).
- Quora answers should be genuinely useful and drive traffic to the site, usually via the quiz link where it fits naturally. Don't force links.
- Meta ads: never "you/your hair" personal-attribute framing or health claims. Talk about the research and the products.
- Pinterest is the priority channel; post 1–3 pins/day, never in bursts. Facebook is a later, light test. Instagram and X are not automated.

### Gmail
- `mcp__Gmail__trash_thread` is pre-approved in `.claude/settings.json` for inbox cleanup (trash only; never send or permanently delete without asking).
