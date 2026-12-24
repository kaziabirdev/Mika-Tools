# Mika Tools — Professional Redesign Plan (6 revision passes)

Goal: turn a cute pastel tool directory into a professional, commercial-grade
business website (Linear/Stripe/Vercel polish applied to a tools directory;
iLovePDF/Smallpdf/TinyWow directory patterns), without breaking any of the
600 tools, routes, SEO prerender, favorites/recent/theme storage, Ctrl+K,
or the honest privacy positioning. No fake stats, testimonials, or logos.
Implementation: Antigravity agent (`agy --model gemini-helium-medium`) in
small scoped steps, using installed skills `frontend-design`,
`web-design-guidelines`, `cro`, `seo-audit` (see SKILLS-INSTALLED.md).
Branch: `redesign/professional-v2`. No push/deploy before owner approval.

---

## Plan v1 (first draft)

- Keep pink→violet gradient identity, make it "more premium": bigger hero,
  glassmorphism, animated gradient blobs, gradient buttons everywhere.
- Homepage: hero → stats cards → categories → featured → all category
  sections → footer. Add testimonials + "trusted by" logo row + pricing-style
  "Free vs Pro" section to look like a business.
- Load Inter from Google Fonts. Add scroll-triggered fade-up animations via
  IntersectionObserver. Add hero illustration/product screenshot mock.
- Restyle cards with larger radius (rounded-[2rem]), stronger shadows,
  gradient icon tiles per category.
- Footer: add giant "Mika Tools" wordmark (owner request, Concat reference).
- Tool pages: gradient header band per category accent.

### Revision 1 — design coherence + honesty critique
Flaws found:
1. v1 doubles down on the exact generic AI-gradient look the audit flagged;
   more glass/blobs = less commercial, not more. Businesses (Stripe, Linear,
   Smallpdf, iLovePDF) use restrained solid color, one brand accent, precise
   typography and spacing — gradient is a garnish, not the identity.
2. Testimonials/logo row/"Free vs Pro" would be **fake** — there is no Pro
   tier, no customers, no logos. Violates honesty rule and would destroy the
   privacy-trust positioning. Cut entirely. Trust must come from verifiable
   facts: 600 tools, 11 categories, 100% in-browser, $0, no accounts, works
   offline, open contact channels.
3. Google Fonts contradicts "nothing leaves your device" (font request leaks
   IP/UA to Google) and breaks offline PWA. Self-host or use system stack.
4. Animated blobs + scroll animations: motion sickness/perf cost, and the
   codebase already records user feedback "subtle easing only — no flashy
   animation". Cut; keep 150–200ms hover/focus transitions only.
5. Gradient header band per tool page × 11 accents = visual chaos and text
   contrast failures (measured: 10/11 accents fail AA as text on white).
Fixes applied → v2: solid ink + single violet brand accent; gradient reserved
for (a) footer giant wordmark, (b) one restrained hero accent; self-hosted
Inter; no fake proof; accent colors demoted to icon/tint duty with AA-safe
text variants.

## Plan v2
- Tokens: ink #101828-ish neutrals, brand violet-700 #6d28d9 (matches
  existing theme-color), emerald only for privacy signals. Radius scale
  8/12/16/24. Solid buttons. Self-hosted Inter variable woff2.
- Homepage: compact hero with live search dropdown → stats strip → popular
  tools (curated 12) → categories with top-tool links → why/privacy +
  comparison table → how it works → browse-all (filter chips + grid) →
  FAQ → dark CTA band → footer with giant wordmark.
- Category page: intro copy + search-within-category + grid + other cats.
- Tool page: breadcrumb, title block with meta chips, favorite + copy-link,
  workbench panel, how-to/FAQ, privacy strip, related tools (8).
- Header: slimmer, solid, mega-menu kept; coffee button toned to outline.

### Revision 2 — conversion + information architecture critique
Flaws found:
1. Hero search dropdown + browse-all filter both driven by same query state
   risks confusing double filtering; and e2e contract requires hero input
   aria-label "Search tools", ?q= prefill showing results, category pill
   buttons ("PDF Tools", "All tools"), Favorites section, mega-menu id/labels.
   Design must preserve these exact hooks or tests break.
2. "Popular tools" curated list must use real slugs and span categories;
   first draft listed password-generator/background-remover which **do not
   exist** in the registry. Verified replacements needed.
3. Comparison table vs "typical upload sites" must stay generic and factual
   (uploads, accounts, ads, file-size limits, watermarks) — no naming/
   shaming competitors, no unverifiable claims.
4. Homepage length: adding why/how/FAQ/CTA on top of 11 category sections
   makes an endless page. The 11×4 category card sections duplicate the
   category cards + browse grid. Cut per-category homepage sections; keep
   categories (with top links) + browse-all. Favorites/recent stay, above
   popular, only when present.
5. CTA band + FAQ + comparison is a lot of new copy; each claim must be
   literally true today (offline after first load — true via SW; "no
   tracking of content" — true; GoatCounter anonymous counts — disclose).
Fixes applied → v3: single search state with dropdown for navigation +
grid filtering below (documented behavior); verified popular slugs;
generic comparison; homepage section budget fixed at 9 sections max.

## Plan v3
Section order: Hero(search) → stats strip → [favorites/recent if any] →
Popular tools → Categories → Why Mika (privacy proof + comparison) →
How it works (3 steps) → Browse all 600 (chips+grid, cap 48) → FAQ →
CTA band → Footer(giant wordmark). Tool/category/header/footer as v2.

### Revision 3 — accessibility critique (WCAG 2.1 AA)
Flaws found:
1. Accent-as-text fails AA (measured ratios in REDESIGN-RESEARCH.md). Need
   per-category `accentText` (light, ≥4.5:1 on white AND on its 12% tint)
   and `accentTextDark` (≥4.5:1 on #0a0a10); icons use accentText too
   (yellow icon = 1.92:1 fails even 3:1 non-text).
2. Opacity-based secondary text (opacity-55/60/65) is unmeasurable over
   tints → replace with solid muted tokens: light #52525b (7.7:1 on white),
   dark #a1a1aa (≈7.9:1 on near-black). Audit every opacity- text class in
   touched files.
3. Favorite star hover-only = invisible on touch, weak affordance. Always
   visible at 40% → full on hover/focus/favorited; 36px+ target.
4. Mega-menu uses role="menu" without arrow-key menu semantics. Either
   implement full menu pattern or (better, simpler) drop menu roles, keep
   disclosure-button pattern with aria-expanded/controls + Esc + focus return.
5. No skip link; focus-visible ring exists (keep, brand color, 2px+offset).
   Search dropdown needs combobox/listbox semantics or simpler: list of
   links with aria-live result count, Esc closes, arrows move active.
   Giant footer wordmark must be aria-hidden decorative, pointer-events-none,
   no overflow at 390px (clamp + overflow hidden + whitespace-nowrap).
6. Touch targets: chips/nav ≥40px height on mobile; popular chips in hero
   are links to tools (≥36px). Color never sole indicator (active chip also
   bold + aria-pressed already).
Fixes applied → v4: accentText tokens + solid muted text + visible favorite
+ disclosure mega-menu + skip link + accessible search dropdown spec +
wordmark a11y rules.

## Plan v4
v3 + full a11y token/semantics spec above. Dark mode: same structure,
surface #0c0c12 / panel #14141c / border white-8%, brand violet-400 for
text accents, wordmark gradient lightened.

### Revision 4 — performance + SEO/prerender safety critique
Flaws found:
1. Homepage JS is already 797 kB raw / 193 kB gzip (registry + icons).
   Budget: **zero new runtime dependencies**, no animation/chart libs, no
   hero image. Inter variable woff2 (latin subset, ~100–120 kB) self-hosted
   with font-display:swap + preload; fallback stack prevents CLS-ish swap
   damage. If font file can't be obtained cleanly, ship refined system stack
   instead — do not block redesign on font.
2. Prerender safety: postbuild generates 600 tool + 11 category + 4 info
   pages with titles/meta/OG/JSON-LD from registry. Redesign must not touch
   scripts/postbuild.mjs, registry metadata, routes, index.html verification/
   goatcounter tags, or sitemap count (616). Homepage H1/copy changes are
   React-side only; keep title/meta as-is (already good).
3. Search improvement (tokenized AND + name-prefix ranking) touches
   searchTools used by hero, browse grid, and Ctrl+K. Risk: e2e expects
   'json' → JSON Formatter visible, 'qr' palette Enter navigates to a tool,
   ?q=qr shows QR Code Generator. Tokenized search must keep those true;
   verify with unit-style node check + e2e subset before/after.
4. Related tools change (featured-first, 8 instead of 3) is registry-helper
   only; ensure no slug duplication and category fallback when <8 tools
   (security category has 9 tools total → 8 related OK; still guard).
5. Giant wordmark with clamp() vw sizing can cause layout shift/overflow if
   font loads late → fixed line-height, overflow-hidden container,
   user-select-none, contain layout. No webfont dependency for sizing
   (use vw-based clamp, not ch).
Fixes applied → v5: perf budget + prerender no-touch list + search change
guardrails + wordmark containment.

## Plan v5
v4 + budgets/guardrails above. Build sequence drafted as 8 agy steps
(tokens → header/footer → cards → hero → home sections → category →
tool shell → search/info polish), each typechecked + diff-reviewed.

### Revision 5 — mobile + dark mode + density critique
Flaws found:
1. Hero at 390px: H1 2.6rem + search + chips + stats currently fills >1
   viewport. New hero must show search + at least start of popular tools
   within first mobile viewport: H1 clamp(2rem, 8vw, 3.75rem), tighter
   paddings, stats strip wraps 2×2 with dividers, popular chips scrollable
   row or wrap max 2 rows.
2. Category cards with top-3 tool links: on mobile these make cards very
   tall ×11. Solution: top links hidden below sm (card = icon/name/count/
   desc), shown sm+. Grid 1col mobile → 2 sm → 3 lg (not 4: richer cards).
3. Tool cards: 4-col xl grid of small cards is directory-standard; keep
   1/2/3/4 but reduce padding (p-5→p-4), radius 24→16, title 15px,
   desc 2-line clamp with min-height for row alignment. Category label
   added as eyebrow text (helps scanning 600 tools).
4. Dark mode: tinted icon tiles (accent 12%) on dark panels can look muddy;
   use accent 16% + accentTextDark icon. Borders white/8, hover border
   brand/40. Footer becomes dark panel in BOTH themes (Concat reference:
   rounded dark footer) — wordmark gradient violet→fuchsia→sky on ink;
   ensure footer text on ink ≥7:1 (zinc-300/400 on #0c0c12 passes).
5. Header at lg (1024) with search+coffee+theme+nav is crowded (coffee
   already xl-only). Keep coffee xl-only outline; search button collapses
   to icon below md (existing behavior, keep); nav lg+.
Fixes applied → v6: mobile hero budget, responsive category-card density,
card density spec, dark-footer-in-both-themes, header breakpoints.

## Plan v6
v5 + responsive/dark specs above.

### Revision 6 — scope, risk, and build-sequence critique
Flaws found:
1. Touching primitives (.btn-primary/.input/.panel/.chip in index.css)
   restyles all 600 tool UIs at once — desired for coherence, but risky:
   tools use these classes with overrides (!rounded-full etc.). Change
   values conservatively (radius, color, shadow) not layout metrics
   (padding/font-size) to avoid breaking tool layouts. Screenshot 3 tool
   types (text, pdf upload, calculator) after step 1.
2. InfoPages (About/Contact/Privacy/Terms) restyle is low-value vs risk;
   limit to shared typography tokens automatically inherited + heading
   color. No structural rewrite.
3. agy step size: Home.tsx rewrite in one step is too big to review.
   Split: 4a hero+search+stats+popular, 4b categories+why+how,
   4c browse+FAQ+CTA. Each step: one file primarily, tsc after, diff review,
   small commit. Layout.tsx similarly: header changes vs footer wordmark
   could split, but one file/step is reviewable if prompt is precise.
4. Copy risk: FAQ/comparison/why copy must be written in plan (below) so
   agy doesn't invent claims. All numbers from TOOLS.length/CATEGORIES.length
   at runtime, never hardcoded "600" in new copy where avoidable.
5. Rollback: branch-only, small commits, before-screenshots saved; if a
   step degrades, revert that commit. No push/deploy without owner approval
   (owner explicitly: show design before publishing).
Fixes applied → v7 final spec below.

---

## Final spec v7 (build this)

### Design tokens
- Font: Inter variable (self-hosted woff2, latin, swap, preload) →
  fallback ui-sans-system stack. Mono: ui-monospace stack (unchanged).
- Light: bg #f7f7f8, surface #ffffff, ink #14141a, muted #52525b,
  border #e4e4e7, brand #6d28d9 (violet-700, 7.1:1 on white), brand-hover
  #5b21b6, privacy emerald text #047857.
- Dark: bg #0a0a10, surface #13131b, ink #f4f4f5, muted #a1a1aa,
  border rgb(255 255 255/.08), brand text #a78bfa, brand solid bg #7c3aed.
- Radius: sm 8 / md 12 / lg 16 / xl 24 (hero/footer panels only).
  Buttons/inputs/chips: 12 (chips full-round ok). Cards 16. Panels 16.
- Shadow: one soft card shadow; hover = border-brand/40 + translateY(-2px)
  + shadow-lift. No colored glow shadows except hero search focus ring.
- Gradient allowed ONLY: footer giant wordmark, logo "Tools" word may go
  solid brand (preferred), hero H1 accent word solid brand. No gradient
  buttons/chips/tiles. "All tools" tile = solid ink panel.
- Category accentText (AA ≥4.98:1 on white; dark variant ≥4.61:1 on ink),
  computed and verified 2026-12-25:
  text #0a75a6/#0ea5e9 · image #cd1570/#ec4899 · pdf #d41212/#ef4444 ·
  social #996206/#f59e0b · developer #167f3d/#22c55e ·
  security #7a44f5/#8b5cf6 · calculators #0e7c70/#14b8a6 ·
  converters #b44c05/#f97316 · generators #8c6b05/#eab308 ·
  audio-file #04768a/#06b6d4 · education #5054ef/#6c6ff2.
  Implement as `accentText`/`accentTextDark` in categories.ts + CSS
  `.accent-text` utility reading `--accent-text`/`--accent-text-dark` vars.
- Type scale: H1 clamp(2.25rem,5vw,3.75rem)/1.05/-0.02em/800; H2 1.5–1.875rem
  /800; H3 1rem/700; body 1rem/1.6; small .875rem; eyebrow .75rem/700/
  uppercase/.08em brand or muted. Section spacing: py-14/20 desktop,
  py-10 mobile; container max-w-7xl px-4 sm:px-6.
- Motion: 160ms ease-out color/border, 200ms transform; mega-menu/search
  dropdown fade+translateY(-4px) 180ms; prefers-reduced-motion: none.

### Header
Solid surface/90 blur, border-b, no gradient hairline. Logo + "Mika Tools"
solid ink (Tools in brand). Tagline under wordmark removed (noise) or kept
xl-only muted. Nav: Categories (disclosure mega-menu, same content,
restyled: white/ink panel, radius 16, category rows with accentText icons,
top-tool links), Popular (/#popular), All Tools (/#browse), Privacy (/privacy)
instead of Featured. Right: search button (icon+label+CtrlK), theme,
coffee outline button xl-only, mobile menu button. Skip-to-content link
first focusable. Preserve aria-labels: "Browse categories", "Search tools",
"Toggle theme", "Menu"; mega panel id `categories-mega-menu`; category link
aria-labels "Name, N tools".

### Homepage sections (copy is final, honest)
1. Hero (compact, left-aligned on lg with right-side mini category/quick
   panel? NO — centered, max-w-3xl, pt-14 pb-10): eyebrow badge
   "600 free tools · No sign-up · No uploads" (runtime count);
   H1: "Everyday tools that never see your files." (accent: "never see
   your files" in brand) — alt approved: "All your everyday tools,
   private by design." Keep original H1 to preserve brand/SEO familiarity,
   accent solid brand. Sub: SITE.description.
   Search: large (h-14, radius 16, border, focus ring brand), live dropdown
   (top 8, icon+name+category, active state, Enter/click navigate, Esc
   close, aria-live count). aria-label "Search tools" (e2e). Below:
   "Popular:" + link chips to real tools: PDF Merger, Image Compressor,
   QR Code Generator, JSON Formatter, Word Counter, Age Calculator.
   Trust row: shield "Files never leave your device" · zap "Instant — no
   queues or limits" · wifi-off "Works offline after first load".
2. Stats strip: 4 divided cells, no cards: "{TOOLS} free tools",
   "{CATS} categories", "100% runs in your browser", "$0 — no account,
   no ads". Border-y, muted labels, ink numbers.
3. Favorites / Recently used (only if present; unchanged behavior).
4. Popular tools (id=popular): curated 12 verified slugs spanning
   categories: pdf-merger, image-compressor, qr-generator, json-formatter,
   word-counter, case-converter, age-calculator, bmi-calculator,
   base64-url-tool, image-resizer-cropper, pdf-splitter,
   password-strength-checker. Heading "Popular tools", sub "The essentials
   people open every day — free, instant, private."
5. Categories (id=categories): 11 rich cards (icon tile accent tint +
   accentText icon, name + count badge, desc, top-3 tool text links sm+,
   "View all N →" accentText) + solid-ink "All {N} tools" tile.
   Grid 1/2/3 cols (sm/lg), xl 3 (richer cards) — or xl:4 with top links
   hidden? Decision: lg:3, xl:4, top links shown all ≥sm, card min-h equal.
6. Why Mika (id=why): heading "Private by architecture, not by promise."
   4 features: (ShieldCheck) "Nothing to upload" — files processed by your
   device's CPU; (UserX) "No accounts" — open and use; (Ban/ MegaphoneOff)
   "No ads, no upsells" — every tool fully free; (WifiOff) "Works offline"
   — installable PWA. + comparison table 2 cols: "Typical online tools"
   (upload files to a server / account for full features / ads & upsells /
   size limits & queues) vs "Mika Tools" (runs on your device / no account
   ever / no ads / no file-size queue — your device is the limit).
   Footnote: "We count anonymous page visits with GoatCounter (no cookies)
   to see which tools help most. Your files and text are never sent anywhere."
7. How it works: 3 numbered steps: "Pick a tool" (search or browse 11
   categories) → "Drop in your file or text" (it stays on your device) →
   "Download the result" (no watermark, no sign-up wall).
8. Browse all (id=browse): heading "Browse all {N} tools", filter chips
   (buttons, aria-pressed, counts; preserve "All tools" + category names
   for e2e), grid cap 48 + "showing X of Y — refine search" note,
   empty state with clear button. Search query from hero filters here too.
9. FAQ (6, details/summary, plus icon rotate): Is Mika Tools really free?
   (yes, all tools, no premium tier; coffee link optional support) ·
   Are my files uploaded? (no, client-side; verify in devtools network tab)
   · Do I need an account? (no) · Does it work offline? (after first load,
   PWA) · Are there file-size limits? (device memory is the limit; large
   PDFs/images depend on your hardware) · Which devices/browsers? (modern
   Chrome/Edge/Firefox/Safari, phone + desktop).
10. CTA band: solid ink rounded-3xl panel, H2 "Your next file never has
    to leave your device.", sub "{N} tools. Zero uploads. Zero sign-ups.",
    buttons: "Search tools" (opens Ctrl+K palette) + "Browse categories".
11. Footer: dark ink panel (both themes), rounded-t-[2rem] or inset rounded
    panel with margin; columns: brand+desc+privacy badge+contact
    (email/WhatsApp/X — e2e hrefs preserved), Categories (11 with counts),
    Popular tools (8 links), Company (About/Contact/Privacy/Terms +
    search button + coffee). Bottom bar: "© {year} Mika Tools — {N} free
    tools, private by design." + "All processing happens in your browser."
    Then GIANT WORDMARK (owner request): aria-hidden, "Mika Tools",
    font-weight 800, letter-spacing -0.03em, whitespace-nowrap,
    font-size clamp(3.5rem, 13.5vw, 12.5rem), line-height .95,
    gradient text violet-400→fuchsia-400→sky-400, container overflow-hidden,
    slight bottom crop via negative margin, select-none, pointer-events-none.
    Must not overflow at 390px; verify screenshot desktop+mobile+dark.

### Category page
Breadcrumb; header: icon tile, H1, expanded intro (description + "N free
tools that run entirely in your browser — no uploads, no sign-up."),
meta chips; search-within-category input (filters grid, aria-label
"Search {category} tools"); other-category chips; grid all tools;
bottom CTA strip linking popular + all categories.

### Tool page shell
Breadcrumb (Home / Category / Tool, aria-current). Header row: icon tile
(accent tint, accentText icon), H1, shortDescription (muted, max-w-2xl),
meta chips: category link chip, "Free", shield "100% browser-based".
Actions: Favorite (aria-pressed), Copy link (clipboard + toast via existing
ToastProvider). Tool component in elevated panel context (tools render own
panels; shell adds spacing only). Below: How to use (numbered, brand
numerals) + FAQ (details) side by side; privacy strip (emerald tint,
shield, "This tool runs 100% in your browser. Your data is never uploaded.");
Related tools: 8, featured-first same-category (registry helper update),
grid 1/2/3/4; "View all {category} tools →" link.

### Search
searchTools: tokenized AND across name/desc/category/keywords; rank:
exact name > name startsWith token > name includes > keyword > desc.
Empty query → TOOLS (unchanged). Ctrl+K palette: restyle to match
(radius 16, category eyebrow, footer hints ↑↓ Enter Esc), keep placeholder
"Search tools…" and keyboard behavior.

### Primitives (index.css classes — value changes only)
.btn-primary: solid brand bg, radius 12, white text, hover darker, no
gradient/glow. .btn-secondary: surface, border, radius 12. .input: radius
12, border, focus ring brand/30 + border brand. .panel: radius 16, border,
soft shadow. .chip: radius full, border, active = solid ink bg white text
(or brand), bold. .label: muted solid. Keep class names + padding metrics.

### Build steps (agy, small, verified each)
0. (coordinator) branch, before-screenshots, skills installed. ✔
1. Tokens+font+primitives: index.css, index.html (font preload only),
   public/fonts/inter-var.woff2, categories.ts accentText fields.
2. Layout: header + footer + giant wordmark + skip link.
3. ToolCard restyle (+ category eyebrow, visible favorite).
4. Home 4a: hero + live search dropdown + stats strip + popular.
5. Home 4b: categories rich cards + why/comparison + how it works.
6. Home 4c: browse-all restyle + FAQ + CTA band. (Remove old featured +
   per-category sections; keep favorites/recent.)
7. CategoryPage + ToolShell (+ relatedTools helper).
8. CommandSearch restyle + searchTools ranking + InfoPages token pass.
Each step: agy prompt cites this spec section + skills; coordinator reviews
diff, runs `npx tsc --noEmit`, fixes small defects, commits locally.
Fallback: retry agy smaller; direct edit only if agy fails, documented.

### QA gates
- tsc clean after every step; `npm run build` clean at end; prerender
  counts unchanged (600/11/4, sitemap 616); dist + homepage chunk sizes
  reported vs baseline (797 kB/193 kB gzip, CSS 99 kB, dist 11 MB).
- Screenshots after: home desktop light/dark, home mobile light/dark,
  sections, category, tool desktop/mobile, footer desktop/mobile/dark,
  Ctrl+K — viewed by coordinator, defects iterated.
- Axe (via @axe-core/playwright? not installed — use axe-core from
  accessibility-auditor project if present, else manual contrast/keyboard
  checks + document). Fix violations introduced.
- E2E: full `npm run test:e2e` if runtime reasonable (600 tools); else
  homepage/header/search/footer/info subset + smoke several tools, with
  honest explanation. Preserve e2e hooks listed in Revision 2.
- No push, no deploy, no GitHub changes. Deliver branch + screenshots +
  REDESIGN-REPORT.md for owner approval.
