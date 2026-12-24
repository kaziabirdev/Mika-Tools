# Mika Tools Redesign — Research

Date: 2026-12-25. Method: competitor pattern analysis via web research
(research subagent fetched TinyWow, iLovePDF, Smallpdf, Sejda, PDF24,
Convertio, CloudConvert, 10015.io, Squoosh page text + reviews; coordinator
cross-checked iLovePDF/TinyWow patterns) + full audit of current Mika Tools
code and screenshots. Sites referenced: https://www.ilovepdf.com,
https://tinywow.com, https://smallpdf.com, https://www.sejda.com,
https://tools.pdf24.org, https://convertio.co, https://cloudconvert.com,
https://10015.io, https://squoosh.app, https://www.remove.bg.

## Competitor patterns (what the leaders do)

### iLovePDF (traffic leader, freemium cloud)
- Hero = one clear headline ("Every tool you need to work with PDFs in one
  place") + subline, then immediately a categorized tool grid (~6 tools
  above the fold), filter chips (All / Organize / Optimize / Convert / Edit /
  Security…). Tool cards: white, colored icon top-left, bold title, 2-line
  description. One solid brand color (red) for primary actions; colorful
  per-tool icons provide the color, chrome stays neutral.
- Trust delegated to footer badges (ISO 27001, HTTPS, PDF Association) and
  scale claims ("trusted by millions"). Premium upsell everywhere; offline
  is a paid feature. Tool pages are almost pure widget: H1 + dropzone + one
  line — rankings ride on authority/intent, not content depth.
- Adopt: tools above the fold, filter chips, neutral chrome + colored icons,
  one brand color. Avoid: upsell pressure, account walls, upload-first model
  (Mika's differentiator is the opposite), badge claims we can't make.

### TinyWow (200+ free tools, closest directory analog)
- Headline "Free Tools to Make Everything Simple", central search bar,
  five colored category cards each with tool count ("PDF Tools 45+") and a
  featured tool, recent-tools shortcuts, stats strip (users/files/tools —
  their claimed numbers), category dropdowns in header, dark mode toggle.
- Monetization: ads + CAPTCHA + premium to remove them. Privacy is the weak
  point users warn about in comments.
- Adopt: central search, category cards with counts + featured tool links,
  stats strip, recent tools. Avoid: ads/CAPTCHA, unverifiable user-count
  stats, playful clutter. Mika stats must be only true numbers (600 tools,
  11 categories, 100% browser, $0).

### Smallpdf / Sejda / PDF24 (professional PDF suites)
- Smallpdf: premium SaaS polish, restrained palette, strong typography,
  product-led hero, pricing/business pages, trust via brand + compliance
  copy. Sejda: dense utilitarian grid, task-first, minimal marketing.
  PDF24: huge catalog, category mega-navigation, SEO content blocks.
- Adopt: Smallpdf restraint/typography for commercial feel; Sejda/PDF24
  density for browse grids; mega-menu category navigation. Avoid: pricing
  funnels and account gates (none exist here — say so plainly).

### Convertio / CloudConvert (converters)
- Single-job hero (dropzone first), format-pair SEO pages, "how to" steps
  and FAQ under the widget, related conversions links, file-privacy notes
  (auto-delete claims), pricing tiers.
- Adopt: how-to + FAQ + related-tools under every tool (already present,
  restyled), privacy note adjacent to the widget. Avoid: upload/auto-delete
  framing — Mika never uploads, stronger claim, state it precisely.

### 10015.io / Squoosh / remove.bg (modern utility design)
- 10015: clean directory, search-first, category sections, minimal chrome.
  Squoosh: single-purpose, delightful but focused workbench, privacy as
  headline feature ("runs locally"). remove.bg: one-job hero, before/after
  proof, then features/pricing/FAQ conversion stack.
- Adopt: search-first directory, privacy-as-headline, proof-by-explanation
  (how client-side works) instead of fake testimonials. Avoid: single-tool
  landing structure for a 600-tool directory.

## Pattern shortlist applied to Mika Tools (ranked)
1. Search as primary hero action with live results (TinyWow/10015) + Ctrl+K.
2. Tools visible above/near fold: popular tools right after compact hero
   (iLovePDF grid-first), not a viewport-tall marketing hero.
3. Category cards with counts + top-tool links (TinyWow cards + PDF24 nav).
4. Neutral chrome, one brand color, color only in category/tool icons
   (iLovePDF/Smallpdf) — kills generic pink-violet gradient identity.
5. Stats strip with only verifiable numbers (TinyWow format, honest values).
6. Privacy proof section + generic comparison vs upload-based tools
   (Squoosh privacy headline; Mika's real differentiator).
7. How-it-works 3 steps + FAQ (Convertio/remove.bg conversion stack).
8. Tool page: breadcrumb, meta chips, widget, privacy strip, how-to, FAQ,
   related tools (Convertio), favorite/copy-link for return visits.
9. Rich footer: categories + popular tools + company + contact, giant
   wordmark (owner request, Concat-style) as brand signature.
10. No ads/accounts/upsells anywhere; coffee support link kept subtle.

## Homepage section order chosen
Hero(search) → stats strip → favorites/recent (if any) → popular tools →
categories → why/privacy+comparison → how it works → browse all (chips+
grid) → FAQ → CTA band → footer with giant wordmark.
## Current Mika Tools audit (coordinator, code + screenshots, 2026-12-25)

Baseline build (main @ 0ec15ce): `npm run build` passes; 600 tool pages +
11 category pages + 4 info pages prerendered, sitemap 616 URLs. `dist/` 11 MB.
Homepage entry chunk `index-*.js` 797 kB raw / 193 kB gzip (includes the
600-tool registry metadata + all Lucide icons) + CSS 99 kB raw. Heavy tool
libs (pdf, xlsx, minify) are correctly lazy. Before-screenshots:
`redesign-screenshots/before-*.png` (12 shots, desktop/mobile, light/dark,
category, tool, footer, Ctrl+K; zero horizontal overflow everywhere).

### What is already good (keep)
- Real functionality depth: Ctrl+K command search with keyboard nav, mega-menu
  with per-category top tools, favorites/recent (localStorage), theme toggle,
  breadcrumbs, per-tool how-to + FAQ + related tools, SEO prerender per route,
  PWA/offline, honest privacy positioning, no ads.
- Card grids are consistent; mobile has no overflow; dark mode exists.

### Weaknesses vs commercial-grade bar
1. **Generic "AI gradient" identity.** Pink→violet gradient on headline, logo
   word, buttons, chips, tiles, hairline, blobs everywhere. Reads templated,
   not like a business. Cute mascot logo + pastel glass stats = consumer-cute,
   not professional/commercial.
2. **Hero consumes the entire first viewport** (desktop and mobile): no actual
   tool is visible above the fold. Competitors put tools/search results first.
   Stat cards ("0 uploads or sign-ups") waste prime space and read awkwardly.
3. **Inter is declared but never loaded** (no @font-face/link anywhere) — the
   site falls back to system fonts, so typography is inconsistent per OS.
4. **Accessibility contrast failures:** category accent colors are used as
   *text* ("Explore →", count chips, icon tiles). Measured on white:
   generators #eab308 = 1.92:1, social #f59e0b = 2.15, developer #22c55e =
   2.28, audio #06b6d4 = 2.43, calculators #14b8a6 = 2.49, text #0ea5e9 =
   2.77, converters #f97316 = 2.80, image #ec4899 = 3.53, pdf #ef4444 = 3.76,
   security #8b5cf6 = 4.23, education #6366f1 = 4.47 — 10 of 11 fail WCAG AA
   4.5:1 for normal text. Opacity-based secondary text (opacity-55/60/65)
   compounds this and is unpredictable over tinted backgrounds.
5. **Homepage is very long and repetitive:** hero + 12 category cards + filter
   chips + favorites + recent + 12 featured + 11 category sections × 4 cards
   (≈56 tool cards) + footer. No "why Mika / how it works / privacy proof /
   FAQ / final CTA" conversion sections at all — the page is a directory dump,
   not a business homepage. Featured = first 12 of 142 `featured:true` tools
   in registry order (arbitrary, text-tool heavy), not a curated popular set.
6. **Search UX gap:** hero search filters a grid far below the fold with no
   live dropdown; typing gives no immediate visible feedback until scroll.
   Search matching is naive substring over joined fields (multi-word queries
   like "pdf merge" only match if the exact phrase appears).
7. **Radius/shadow monotony:** rounded-3xl + soft shadow on every surface;
   pill buttons everywhere; no density hierarchy between marketing sections
   and the tool UI itself. Tool pages look like the homepage, not a focused
   workbench.
8. **Footer is functional but plain:** no popular-tools links, no giant
   wordmark (user explicitly requested a Concat-style oversized "Mika Tools"
   footer wordmark), contact block mixes personal WhatsApp/X with business
   framing, no copyright line with year, "More categories" heading is weak.
9. **Trust proof is asserted, not shown:** "100% private" repeated as badges,
   but no explanation section (how client-side processing works, what
   GoatCounter counts, offline capability), no comparison vs upload-based
   sites, no FAQ answering cost/limits/accounts.
10. **Small defects:** favorite star on cards is hover-only (invisible on
    touch until favorited); `pl-13`/`h-4.5` arbitrary-ish spacing; category
    page has no search-within-category and no intro copy beyond one line
    (thin SEO); related tools = first 3 same-category in registry order;
    no skip-to-content link; mega-menu `role="menu"` without menu keyboard
    semantics (arrow keys) — ARIA pattern mismatch.

## Appendix — detailed competitor teardown (research subagent, full report)
Headline: winners make the directory the hero (iLovePDF/Smallpdf/Sejda/PDF24)
or the tool the hero (Convertio/CloudConvert/Squoosh); Mika needs directory
homepage + tool-first tool pages, search as bridge (TinyWow/10015 territory).
Per-site adopt/avoid: TinyWow — stat strip, category cards with counts,
popular filter tabs; avoid ads/captcha friction and rating schema. iLovePDF —
grid above fold, uniform cards, one action colour, result-screen tool
chaining, footer-as-sitemap; avoid no-search (fatal at 600 tools) and
quantity paywalls. Smallpdf — 6-card popular curation, benefit copy, trust
below grid; avoid trial CTA and inflated claimed stats. Sejda — limits/privacy
line touching upload button, specific small trust proof, real how-to guides;
avoid undifferentiated density. PDF24 — All/Recent/Favourites tabs +
localStorage personalisation, "how is this free" candour; avoid icon-only
cards and in-grid ads. Convertio/CloudConvert — drop-zone-first tool pages,
countable catalogue with per-category counts generated from real registry;
avoid fake-precision counters. 10015.io (closest competitor) — outcome
screenshots on featured cards, category counts+contents, maker trust block
with coffee ask, exemplary tool-page SEO shell with honest-limits FAQ;
avoid 21 categories/225-tool misc drawer and count drift. Squoosh — "never
leaves your device" one-liner, sample/demo state, paste input, live result
feedback; avoid zero SEO content. Canva/remove.bg anti-pattern — never gate
the download behind login/paywall after a "free" headline.
Mistakes to avoid: SaaS hero with no tools visible, undifferentiated cards,
fake trust metrics, free-bait, privacy theatre, rainbow chrome, generic SEO
filler, search as afterthought, desktop-only interactions, hand-typed count
drift, novelty-skewed featuring, monetization-creep cues. Full per-site
teardown retained in coordinator transcript; patterns above were the ones
applied in REDESIGN-PLAN.md v7.
