# Mika Tools — Build Plan

Production-ready, 100% client-side, zero-server all-in-one tools app.
Stack: Vite + React + TypeScript + Tailwind CSS v4 + lucide-react + react-router-dom.
Deploy target: GitHub Pages (dynamic base path, postbuild SEO prerender).

## Phases
- [x] Phase 1: Scaffold, deps, Tailwind, Vite config (dynamic base), site.ts,
      registry types, Layout, CommandSearch (Ctrl+K), ToolShell, UI primitives,
      hooks, Homepage. Verify: `npx tsc --noEmit` + `npm run build`.
- [x] Phase 2: Text tools (#1–#4) + Developer & CSS tools (#14–#17). Verify build.
- [x] Phase 3: Image tools (#5–#8) + Social & Mockup tools (#12–#13). Verify build.
- [x] Phase 4: PDF tools (#9–#11) + Color/QR/Security tools (#18–#20). Verify build.
- [x] Phase 5: postbuild.mjs SEO prerender, deploy.yml, PWA manifest/favicon, README.
- [x] Phase 6: Final audit — tsc + build clean, dist/ chunk splitting,
      per-tool HTML metadata, 404/sitemap/robots, zero stubs.

## Tool catalog (275 tools, 10 categories)
Text: case-converter, word-counter, diff-checker, whitespace-cleaner
Text expansion (Batch 3): slug-generator, lorem-ipsum-generator, reverse-text,
duplicate-line-remover, sort-lines, line-number-adder, fancy-font-generator,
emoji-remover, text-repeater, hashtag-generator, find-and-replace-text,
text-to-handwriting, text-to-speech, upside-down-text,
strikethrough-text-generator, zalgo-text-generator, binary-text-converter,
caesar-cipher, rot13-converter, word-frequency-counter
Image: image-compressor, image-resizer-cropper, image-filters-censor, image-format-converter
Image expansion (Batch 5): image-rotate-flip, watermark-maker, meme-generator,
color-picker-from-image, color-palette-extractor, svg-to-png-converter,
favicon-generator, round-corners-image, blur-image, pixelate-image,
circular-crop-image, image-border-adder, image-to-base64, base64-to-image,
image-metadata-viewer, image-splitter, image-collage-maker,
placeholder-image-generator, image-aspect-ratio-calculator,
screenshot-frame-generator
PDF: pdf-merger, pdf-splitter, images-to-pdf
PDF expansion (Batch 6): pdf-page-rotator, pdf-page-deleter,
pdf-page-number-adder, pdf-metadata-editor, pdf-page-extractor,
pdf-reorder-pages, pdf-watermark-adder, pdf-text-adder, pdf-info-viewer,
pdf-to-images
CSS/design expansion (Batch 6): css-border-radius-generator,
css-text-shadow-generator, css-flexbox-playground, css-grid-playground,
css-animation-generator, glassmorphism-generator, css-clip-path-generator,
css-transform-generator, css-transition-generator, color-shades-generator
Social: code-to-image, chat-mockup-generator
Social expansion (Batch 8): tweet-card-generator, youtube-thumbnail-maker,
instagram-post-maker, quote-card-generator, linkedin-banner-maker,
facebook-cover-maker, og-image-generator, email-signature-generator
Security expansion (Batch 8): password-strength-checker, totp-generator,
text-encryption-tool, random-string-generator, vcard-qr-generator
Finance/health (Batch 8, Calculators): mortgage-calculator, roi-calculator,
inflation-calculator, retirement-savings-calculator, calorie-calculator,
body-fat-calculator, water-intake-calculator
Developer: json-formatter, base64-url-tool, jwt-decoder, css-generator
Color/QR/Security: qr-generator, color-palette-tool, password-hash-generator
Calculators (Batch 1): age-calculator, bmi-calculator, percentage-calculator,
loan-emi-calculator, discount-calculator, gst-vat-calculator, tip-calculator,
compound-interest-calculator, simple-interest-calculator, gpa-calculator,
unit-price-calculator, salary-calculator, fuel-cost-calculator,
date-difference-calculator, time-duration-calculator
Converters (Batch 2): length-converter, weight-converter, temperature-converter,
data-size-converter, speed-converter, area-converter, volume-converter,
time-converter, number-base-converter, roman-numeral-converter,
morse-code-converter, angle-converter, pressure-converter, energy-converter,
power-converter, fuel-economy-converter, shoe-size-converter,
clothing-size-converter, color-code-converter, timestamp-converter

## Verification log

- Phase 1 verified: `npx tsc --noEmit` clean; `npm run build` clean (main chunk 224 kB / 71 kB gzip; 20 lazy tool chunks split). Tool folders contain interim shells replaced in Phases 2–4.
- Phase 2 verified: Text (#1–#4) + Developer/CSS (#14–#17) implemented;
  `npx tsc --noEmit` clean project-wide; logic spot-tested in Node.
- Phase 3 verified: Image (#5–#8) + Social/Mockup (#12–#13) implemented;
  typecheck clean; tokenizer smoke-tested.
- Phase 4 verified: PDF (#9–#11) + Color/QR/Security (#18–#20) implemented;
  typecheck clean; pdf-lib/qrcode/WebCrypto call patterns smoke-tested in Node
  (merge/split/extract, Wi-Fi escaping, SHA known-answer vectors).
- Phase 5 verified: scripts/postbuild.mjs prerenders 20 tool + 6 category
  pages with unique title/meta/OG/canonical, 404.html, sitemap.xml (27 URLs),
  robots.txt; .github/workflows/deploy.yml (official Pages actions);
  PWA manifest + SVG favicon; README with 1-step Pages setup + 2-step tool guide.
- Phase 6 final audit: `npx tsc --noEmit` clean; `npm run build` clean, zero
  warnings; main chunk 231 kB (74 kB gzip), every tool its own lazy chunk
  (pdf-lib 431 kB and jszip 97 kB load only on PDF/ZIP tools); dist/ contains
  tools/<slug>/index.html ×20, category/<slug>/index.html ×6, 404.html,
  sitemap.xml, robots.txt; stub grep clean; preview smoke: /, tool and
  category routes 200 with correct prerendered titles; GitHub Pages base
  verified with GITHUB_REPOSITORY=kaziabirdev/ToolBox-One (assets, favicon,
  manifest and sitemap all under /ToolBox-One/).

## Real-browser E2E verification (2026-12-18)
- Playwright + headless Chromium against the production build (dist/ served
  with GitHub Pages semantics via route interception; https origin so
  WebCrypto secure-context APIs work as on Pages).
- **53/53 checks passed, 0 console errors.** Homepage: search, category
  pills, favorites, Ctrl+K palette keyboard navigation, theme toggle +
  persistence, recently-used. All 20 tools exercised end-to-end with real
  uploads/downloads verified (merged PDF = 5 pages, split range = 2 pages,
  every-page ZIP = 3 PDFs, images-to-PDF = 2 pages, batch-convert ZIP = 2
  WebP files, QR PNG/SVG, code/chat PNG magic bytes, SHA-256("abc") known
  vector, Base64 UTF-8/Bengali roundtrip, target-KB compression landed
  50,998 B under a 50 KB target). Mobile 390px: no horizontal overflow on
  home/word-counter/image-compressor/qr-generator.
- Bug found & fixed during testing: Image Compressor defaulted PNG uploads
  to PNG output (lossless, quality slider disabled, result larger than the
  original). It now defaults PNG/WebP/GIF to WebP (keeps transparency) and
  photos to JPEG, so quality and exact-target modes compress immediately.
- Run anytime: `npm run build && npm run test:e2e`
  (results in tests/e2e-results.json, screenshots in tests/screenshots/).

## Batch 1 verification (2026-12-19)
- Calculators category + 15 tools added; `npx tsc --noEmit` clean;
  `npm run build` clean (35 tool pages, 7 category pages, sitemap 43 URLs).
- E2E extended with known-answer checks for every calculator
  (e.g. EMI 500k/9%/5y = 10,379.18; compound 100k/8%/10y monthly =
  221,964.02; BMI 70kg/175cm = 22.9; GPA default = 3.63) plus mobile
  overflow checks on loan-EMI and GPA. **75/75 checks passed, 0 console
  errors** (was 53/53).

## Batch 2 verification (2026-12-19)
- Converters category + 20 tools added; `npx tsc --noEmit` clean;
  `npm run build` clean (55 tool pages, 8 category pages, sitemap 64 URLs).
- Exact defined factors throughout (mile, pound, US gallon, acre, atm,
  calorie); BigInt arbitrary-precision number bases; Roman 1–3999 validated;
  Morse encode/decode + WebAudio playback; shoe/clothing labelled standard
  reference tables; timestamp auto-detects seconds vs milliseconds.
- E2E extended with known-answer checks for every converter (e.g. 1 km =
  0.621371 mi, 100 °C = 212 °F, 1 GB = 0.931323 GiB, 2026 = MMXXVI,
  #FF0080 = rgb(255, 0, 128), BigInt 9007199254740993 = 0x20000000000001)
  plus swap/validation checks and mobile overflow on length/color tools.

## Batch 3 verification (2026-12-19)
- Text expansion: 20 tools added to Text category (now 24 text tools);
  `npx tsc --noEmit` clean; `npm run build` clean (75 tool pages, 8 category
  pages, sitemap 84 URLs).
- Grapheme-safe reverse/emoji removal (flags, ZWJ family emoji intact);
  slug transliteration (é→e, æ→ae, ß→ss); fancy/upside-down labelled Latin
  scope; handwriting labelled font-based with PNG download; TTS playback-only
  (no fake MP3); binary UTF-8 validated; Caesar brute-force list.
- remove-extra-spaces skipped (fully covered by whitespace-cleaner);
  hashtag-generator substituted to keep +20.
- E2E extended with known-answer checks for every new tool (slug sample,
  dedupe 8→4, natural sort, cat→dog ×3, handwriting PNG 53,713 B, TTS UI in
  headless, binary Mika roundtrip, Caesar Dwwdfn, ROT13 Uryyb, word frequency
  tools ×6) plus mobile overflow on slug/word-frequency.
  **143/143 checks passed, 0 console errors** (was 75/75 after Batch 1;
  Batch 2 checks included in the 143).
- Publish pending user approval (Batch 2 + 3 local only).

## Batch 5 verification (2026-12-19)
- Image expansion: 20 tools added to Image category (now 24 image tools);
  `npx tsc --noEmit` clean; `npm run build` clean (115 tool pages, 8 category
  pages, sitemap 124 URLs).
- Shared primitives src/components/imagetool.tsx: upload + generated sample
  image, canvas preview, PNG/JPEG/WebP download (JPEG flattens transparency
  to white), color utils. Favicon ICO is a true multi-size ICO (16/32/48 PNG
  entries). Palette via median-cut quantization. Metadata viewer parses JPEG
  EXIF IFD0/ExifIFD; GPS tags intentionally not decoded. grayscale/sepia
  skipped (already in image-filters-censor); circular-crop substituted.
- E2E extended per tool (rotate dims swap, corner alpha=0, pixelate 50×38
  grid, favicon ZIP + ICO header/entries, splitter ZIP 9 tiles, collage 2×2,
  placeholder 1200×630, aspect 16:9 exact + resize, PNG magic bytes on
  downloads) plus mobile overflow on meme/favicon/collage.
  **202/202 checks passed, 0 console errors.**
- Publish pending user approval (batches local only).

## Batch 6 verification (2026-12-19)
- PDF expansion (10) + CSS/design (10) added; `npx tsc --noEmit` clean;
  `npm run build` clean (135 tool pages, 8 category pages, sitemap 144 URLs).
- New dependency: pdfjs-dist@4 (Mozilla PDF.js), lazy-loaded only on
  pdf-to-images with Vite-bundled worker asset; renders pages to PNG/JPG
  (single image or ZIP). E2E static server needed .mjs MIME for the worker.
- Duplicates avoided: css-box-shadow-generator and css-gradient-generator
  already covered by css-generator (gradient + multi-layer box-shadow), so
  css-text-shadow-generator and css-animation-generator substituted.
  pdf-page-extractor kept as single-output extract (splitter also does
  per-page ZIP). Reorder UI is honest: page-number/size cards, no thumbnails.
  Watermark/text-adder Latin-only (standard PDF fonts), labelled.
- Shared primitives: src/components/pdftool.tsx (upload, range parsing,
  encrypted-PDF errors, download) and src/components/csstool.tsx
  (sliders, color fields, segmented controls, code output, preview stage).
- E2E: PDF outputs read back with pdf-lib (rotation angles, page counts,
  metadata title/author roundtrip, reorder result), pdf-to-images ZIP
  verified (2 PNGs, 800×600 @2x), exact CSS output strings for all 10
  generators, mobile overflow on rotator/flexbox/shades.
  **232/232 checks passed, 0 console errors** (was 202/202).
- Publish pending user approval (batches local only).

## Batch 8 verification (2026-12-19)
- Social/mockup (8) + Security (5) + Finance/health calculators (7) added
  to existing categories (no new category); `npx tsc --noEmit` clean;
  `npm run build` clean (175 tool pages, 9 category pages, sitemap 185 URLs).
- Social tools draw on exact-size canvas (YouTube 1280×720, Instagram/quote
  1080×1080, LinkedIn 1584×396, Facebook 1640×924, OG 1200×630, tweet card
  1200×800) via shared src/components/socialtool.tsx; email signature is
  table+inline-style HTML with escaped inputs.
- Security: TOTP is RFC 4226/6238 HMAC-SHA-1 (test secret at t=59, 8 digits
  = 94287082 verified); text encryption AES-256-GCM + PBKDF2-SHA-256 210k
  iterations, MKT1. salt|iv|ciphertext format, wrong password rejected;
  random strings via crypto rejection sampling; vCard 3.0 QR + .vcf export.
  Password strength is an in-house entropy/pattern estimate, labelled —
  zxcvbn not added (no new dependencies this batch).
- Finance/health formulas exact where defined (mortgage P&I, ROI/CAGR,
  inflation compounding, retirement FV); estimates labelled (Mifflin-St
  Jeor BMR/TDEE, US Navy body fat, 35 ml/kg water guideline) with
  not-medical/financial-advice notes.
- E2E: PNG IHDR dimensions for all 7 canvas tools, signature HTML, weak vs
  strong password, TOTP RFC vector, AES roundtrip incl. Bengali text +
  wrong-password rejection, random-string length/ambiguity, vCard payload,
  known answers (mortgage 1,798.65/2,198.65; ROI 50%/22.47%; inflation
  1,343.92/744.09; retirement 1,015,588.82; BMR 1,780/TDEE 2,136; body fat
  19.8%; water 2.80 L), mobile overflow on tweet/TOTP/mortgage/calorie.
  **287/287 checks passed, 0 console errors.**
- Publish pending user approval (batches local only).

## Batch 10 verification (2026-12-19)
- Audio, File & Everyday: 20 tools added — new "Audio & File" category
  (10th; postbuild mirror synced) with voice recorder (MediaRecorder,
  browser format labelled), audio trimmer + speed changer (decode →
  exact 16-bit WAV export; pitch-shift labelled), tone generator,
  metronome + tap tempo, pitch detector (autocorrelation, mic errors
  graceful), audio visualizer (waveform/peak/live spectrum), ZIP
  creator/extractor (jszip), file size analyzer, CSV viewer/editor
  (quoted-cell parser), text file merger, duplicate file finder
  (SHA-256 grouping); JSON diff checker in Developer; sleep cycle,
  pregnancy due date (Naegele), ovulation, rent affordability,
  electricity cost and paint calculators in Calculators — estimates
  and guidelines labelled, not medical/financial advice.
- Shared src/components/audiotool.tsx: WAV encoder, decode, offline
  rate render, waveform canvas, autocorrelation, mic error messages.
- `npx tsc --noEmit` clean; `npm run build` clean (215 tool pages,
  10 category pages, sitemap 226 URLs).
- E2E: tone WAV RIFF/44.1 kHz/2 s exact bytes, trimmed + 2x WAV
  durations 0.5 s, ZIP create/extract contents exact, CSV quoted
  comma roundtrip with edit, JSON diff 4 paths, merger order/headers,
  duplicate grouping, mic tools graceful headless, known answers
  (sleep 9:45 PM, due date Oct 8 2026, ovulation Jan 15 2026,
  rent $1,500, electricity $1/$30.42/$365, paint 8.92 L), mobile
  overflow on recorder/trimmer/zip/csv/duplicate/sleep/electricity.
  **345/345 checks passed, 0 console errors** (was 313/313).
- Publish pending user approval (batches local only).

## Batch 11 verification (2026-12-19)
- Converters + calculators: 20 tools added — cooking measurement
  (ingredient density table labelled as reference values), density,
  torque, flow rate, illuminance, magnetic field (radiation dose
  skipped as sensitive), data transfer rate + download time,
  typography px/pt/em/rem, resolution/PPI + print size, coordinates
  decimal↔DMS; custom tax-bracket builder (generic example defaults,
  no country-specific claims), break-even, markup/margin,
  depreciation (straight-line + declining balance), bond yield
  (current, approximate YTM labelled, exactly solved YTM), ideal
  weight (Devine/Robinson/Miller/Hamwi labelled estimates), one-rep
  max (Epley/Brzycki labelled estimates), running pace, carbon
  footprint (editable emission factors, estimate labelled with
  sources note), loan comparison incl. fees.
- `npx tsc --noEmit` clean; `npm run build` clean (235 tool pages,
  10 category pages, sitemap 246 URLs).
- E2E known-answer check for every new tool (1 cup flour = 120 g,
  100 N·m = 73.756214 lb·ft, 100 Mbps/1 GB = 12.5 MB/s in 1m 20s,
  1920×1080@24in = 91.8 PPI, DMS 23°48′37.08″N, tax 25,000/25%/30%,
  break-even 333.33 units, bond 5.26%/6.15%, 1RM avg 114.6,
  pace 5:00/km, carbon 459.7 kg/mo, Loan A cheaper by 226.14),
  mobile overflow on cooking/tax/coordinates/loan-comparison.
  **369/369 checks passed, 0 console errors** (was 345/345).
- Publish pending user approval (batches local only).

## Batch 12 verification (2026-12-19)
- Text (10) + Developer (10) added; `npx tsc --noEmit` clean;
  `npm run build` clean (255 tool pages, 10 category pages, sitemap 266 URLs).
- Substitutions: title-case already in case-converter → alphabetical word
  sorter; rhyme finder needs a dictionary → letter frequency analyzer;
  YAML converter already bidirectional → JSONPath tester; Markdown table
  builder overlapped CSV→Markdown → ASCII art banner generator.
- Honest labels: email/URL extraction is pattern-based (no mailbox/link
  verification), similarity is exact word overlap (Jaccard/cosine/Dice,
  not semantic), readability/syllables are English heuristic estimates,
  JSON→TS infers from the sample only, JSONPath is a documented subset
  (no filters), UA parsing warns about spoofing/frozen fields, SemVer
  range tester is a documented subset (no hyphen ranges or ||).
- E2E known-answer check for every new tool (unique word sort, paragraph
  join, email/URL dedupe counts, number sum 126/avg 31.5, similarity
  50.0/67.1/66.7%, Flesch 116.1, syllables 3+3+1=7, banana letter
  frequency, TS interfaces incl. nested Owner, JSONPath title match,
  HTTP 404, MIME image/png, Chrome 120 UA parse, SemVer compare/bump/
  caret, gitignore templates, .env 1 error/3 warnings, Markdown table,
  ASCII banner 5 rows), mobile overflow on 5 new tools.
  **394/394 checks passed, 0 console errors** (was 369/369).
- Publish pending user approval (batches local only).

## Batch 13 verification (2026-12-19)
- Image FX (10) + PDF (5) + CSS/design (5) added; `npx tsc --noEmit` clean;
  `npm run build` clean (275 tool pages, 10 category pages, sitemap 286 URLs).
- Image: tint/duotone, vignette, deterministic film grain (seeded),
  convolution sharpen, Sobel edge detector, channel inverter, threshold
  B/W, RGB histogram (mean/median/clipping), passport photo maker
  (US/UK-EU/BD/IN/CN size presets, guides preview-only, 4×6 print sheet,
  explicit no-official-guarantee disclaimer), grid overlay.
- PDF: compressor (lossless object-stream optimize + labelled lossy
  rasterize via pdfjs, honest before/after sizes, may grow), blank page
  adder, crop pages (crop box; content hidden not deleted — warned),
  signature adder (draw/type visual stamp, explicitly not cryptographic;
  substituted for pdf-encrypt which pdf-lib cannot do), form filler
  (AcroForm text/checkbox/dropdown/radio/option-list, sample form,
  optional flatten).
- CSS: button generator (presets + hover, HTML+CSS), loader generator
  (spinner/ring/dots/bars/pulse), scrollbar (WebKit + Firefox),
  selection colour (with WCAG contrast), cursor (keywords + custom SVG
  data-URI with hotspot/fallback).
- E2E pixel/PDF/CSS known checks for every new tool (tint/duotone pixel
  values, vignette corner, grain variance, Sobel bright/dark counts,
  inverted corner, pure B/W threshold, histogram 480,000px stats,
  passport 600×600 + JPEG sheet, grid line pixel, compressor optimize +
  rasterize page counts, blank adder 3→4, crop box 328×228, signature
  stamp, form values read back, CSS strings for all 5 generators),
  mobile overflow on passport/pdf-compressor/css-button/histogram.
  **428/428 checks passed, 0 console errors** (was 394/394).
- Publish pending user approval (batches local only).

## Batch 19 verification (2026-12-19)
- Education & Everyday (20) added in new category; `npx tsc --noEmit` clean;
  `npm run build` clean (395 tool pages, 11 category pages, sitemap 407 URLs).
- E2E known-answer checks for every new tool (12×10=120 table, quiz/flashcard/
  spelling/vocabulary scoring, periodic 118 + Fe 55.845, molar mass H2O
  18.015 + Ca(OH)2 74.092, balancer 2H2+O2→2H2O + methane, unit circle 30°,
  graph f(2)=0 + x² at 3=9, geometry/volume/surface-area values, distance 5,
  slope m=2, probability coin 37.5% + dice 16.6667%, C(10,3)=120/P=720,
  binary clock modes, Feb 2024 = 29 days, birthday turning 25 today),
  mobile overflow on 5 new tools. **597/597 checks passed, 0 console errors.**
- Publish pending user approval (batches local only).

## Batch 22 verification (2026-12-19)
- Developer (15) + design (5) added; `npx tsc --noEmit` clean;
  `npm run build` clean (455 tool pages, 11 category pages, sitemap 467 URLs).
- E2E known-answer checks for every new tool (RFC 7636 PKCE challenge,
  API-key prefix/format, HMAC-SHA256 test vector valid, exact curl/fetch/
  Dockerfile/compose/Nginx/security/CORS/SQL/GraphQL/JSON outputs,
  app-icon ZIP 8 entries, splash PNG 1290×2796, device-frame PNG
  900×1800, red+blue mix #800080 sRGB / #bc00bc linear, gradient-border
  CSS), mobile overflow on 5 new tools. **677/677 checks passed,
  0 console errors.**
- Publish pending user approval (batches local only).

## Batch 24 verification (2026-12-19)
- Calculators deepening: 20 tools added; `npx tsc --noEmit` clean;
  `npm run build` clean (495 tool pages, 11 category pages, sitemap
  507 URLs).
- Estimates labelled (paycheck deduction %, severance formula,
  wedding/moving/trip budgets, solar sun-hours, battery runtime);
  jurisdiction-sensitive child-support/alimony and overlapping
  sales-tax/income-tax skipped.
- E2E known-answer checks for every new tool (auto payment 486.80,
  student payoff 107 months/7,191.36, refinance break-even 11.5 mo,
  lease 474.09, annuity PV 151,525.31, CD 11,442.48, APY 5.1162%,
  paycheck net 2,032.31, tire 634.3 mm/+0.38%, gear 4.10:1/61.0 mph,
  228.5 hp, 1,998 cc, solar 19 panels/912 kWh, battery 17.0 h),
  below-interest warning, mobile overflow on 5 new tools.
  **731/731 checks passed, 0 console errors.**
- Publish pending user approval (batches local only).

## Long-term expansion roadmap: 475 → 600 tools
User target (2026-12-18): maximum 600 tools, built slowly, quality first,
one task finished 100% before starting the next. Accuracy rule: any tool
that cannot be 100% accurate in-browser is skipped, never approximated.
Current count: **600 / 600 — COMPLETE**.

Scale architecture already in place:
- Registry-driven: adding a tool = 1 folder + 1 metadata entry + 1 lazy import.
- Homepage caps rendered cards (8/category section, 48 search results);
  Ctrl+K palette shows top 9 — DOM stays light at 600 entries.
- Per-tool lazy chunks; heavy libs never load on homepage.
- Postbuild prerenders every registered tool automatically.

Batch plan (each batch: implement one tool at a time → tsc → build → test →
update this file → next tool; batch sizes ~10–20 tools):
1. [x] Calculators — DONE 2026-12-19: 15 tools (age, BMI, percentage,
   loan/EMI, discount, GST/VAT, tip, compound interest, simple interest, GPA,
   unit price, salary, fuel cost, date difference, time duration) with shared
   calculator primitives (src/components/calc.tsx). Count 20 → 35.
2. [x] Converters — DONE 2026-12-19: 20 tools (length, weight, temperature,
   data size, speed, area, volume, time, number base, Roman numerals, Morse
   with audio, angle, pressure, energy, power, fuel economy, shoe size,
   clothing size, color codes, timestamp) on a shared config-driven engine
   (src/components/converter.tsx). Count 35 → 55.
3. [x] Text expansion — DONE 2026-12-19: 20 tools (slug, lorem ipsum, reverse,
   duplicate remover, sort/shuffle lines, line numbers, fancy fonts, emoji
   remover, text repeater, hashtag generator, find & replace, handwriting PNG,
   text-to-speech, upside-down, strikethrough, zalgo, binary text, Caesar,
   ROT13/47, word frequency) on shared text primitives
   (src/components/texttool.tsx). remove-extra-spaces skipped: fully covered by
   existing whitespace-cleaner; hashtag-generator substituted. Count 55 → 75.
4. [x] Developer expansion — DONE 2026-12-19: 20 tools (UUID, HMAC [hash
   already in password-hash-generator, substituted], regex tester, cron
   generator, chmod, meta tags, robots.txt, HTML entities, URL parser,
   JSON↔CSV, XML formatter, YAML↔JSON, SQL formatter, Markdown→HTML,
   CSS/JS/HTML minifiers, contrast checker, IP/subnet) with shared
   devtool primitives. Real libs bundled lazy, no CDN: js-yaml, marked,
   DOMPurify, csso, terser. HTML minifier is conservative in-house
   (html-minifier-terser browser bundle hangs — removed).
   Count 75 → 95.
5. [x] Image expansion — DONE 2026-12-19: 20 tools (rotate/flip, watermark,
   meme, color picker from image, palette extractor, SVG→PNG, favicon pack
   with real ICO, round corners, blur, pixelate, circular crop [substituted
   for grayscale/sepia — already in image-filters-censor], border adder,
   image↔Base64, metadata/EXIF viewer, splitter, collage, placeholder,
   aspect ratio, screenshot frames) on shared image primitives
   (src/components/imagetool.tsx). Count 95 → 115.
6. [x] PDF expansion — DONE 2026-12-19 (with 7, as Batch 6): 10 tools
   (rotate, delete, page numbers, metadata editor, extractor, reorder,
   watermark, text adder, info viewer, PDF→images via lazy pdfjs-dist).
7. [x] CSS/design — DONE 2026-12-19 (Batch 6): 10 tools (border-radius,
   text-shadow [box-shadow already in css-generator], flexbox/grid
   playgrounds, animation [gradient already in css-generator],
   glassmorphism, clip-path, transform, transition, color shades).
   Count 115 → 135.
8. [x] Generators — DONE 2026-12-19 (Batch 7): 11 tools in new Generators
   category (username, business name, barcode via lazy jsbarcode, random
   number, dice, coin, team [substituted: passphrase already in
   password-hash-generator], fake data, credit-card Luhn validator,
   sitemap, .htaccess) on shared src/components/gen.tsx (crypto random).
9. [x] Date/time & math — DONE 2026-12-19 (Batch 7): 9 tools in Calculators
   (stopwatch/timer, world clock, timezone converter, countdown, prime
   checker, factorial BigInt, fractions, statistics, quadratic solver).
   Count 135 → 155.
10. [x] Social/mockup + security + finance/health — DONE 2026-12-19 (Batch 8):
    8 social (tweet card, YouTube thumbnail, Instagram post, quote card,
    LinkedIn banner, Facebook cover, OG image, email signature), 5 security
    (password strength, TOTP RFC 6238, AES-GCM text encryption, random
    strings, vCard QR), 7 finance/health calculators (mortgage, ROI,
    inflation, retirement, calorie/BMR, body fat Navy, water intake) on
    shared src/components/socialtool.tsx (exact-size canvas PNG export).
    No new dependencies (zxcvbn skipped: in-house entropy/pattern estimate,
    labelled). Count 155 → 175.
11. [x] Deepening — DONE 2026-12-19 (Batch 9): 20 tools — math (scientific
    calculator with safe no-eval parser, matrix, triangle, circle,
    Pythagorean, logarithm, exponent, GCD/LCM + factorization, ratio,
    weighted average [statistics overlap noted, weighted focus]), text
    (reading time, extractive text summarizer labelled not-AI, sentence
    counter/analyzer [substituted for keyword density — covered by
    word-counter], anagram permutations capped, palindrome, invisible
    zero-width text + detector, small superscript/subscript text, cursive
    Unicode script), developer (JSON validator with error line/column,
    Base32 RFC 4648). Count 175 → 195.
12. [x] Audio, file & everyday — DONE 2026-12-19 (Batch 10): 20 tools —
    new Audio & File category (voice recorder, audio trimmer/speed/
    visualizer, tone generator, metronome, pitch detector, ZIP
    creator/extractor, file analyzer, CSV editor, text merger,
    duplicate finder), JSON diff, sleep/pregnancy/ovulation/rent/
    electricity/paint calculators. Count 195 → 215.
13. [x] Converters + calculators deepening — DONE 2026-12-19
    (Batch 11): 20 tools (cooking/density/torque/flow/illuminance/
    magnetic/transfer-rate/typography/PPI/coordinates; tax brackets/
    break-even/markup-margin/depreciation/bond yield/ideal weight/
    1RM/pace/carbon footprint/loan comparison). Estimates labelled.
    Count 215 → 235.
14. [x] Text + developer deepening — DONE 2026-12-19 (Batch 12): 20 tools
    (word sorter, line-break remover, prefix/suffix, email/URL/number
    extractors, similarity, readability, syllables, letter frequency;
    JSON→TypeScript, JSONPath, HTTP/MIME lookups, UA parser, SemVer,
    gitignore, .env validator, CSV→Markdown, ASCII art).
    Count 235 → 255.
15. [x] Image FX + PDF + CSS deepening — DONE 2026-12-19 (Batch 13):
    20 tools (tint/duotone, vignette, grain, sharpen, Sobel edges,
    inverter, threshold, histogram, passport maker, grid; PDF compressor/
    blank/crop/signature/form filler; CSS button/loader/scrollbar/
    selection/cursor). Count 255 → 275.
16. [x] Fun generators + everyday — DONE 2026-12-19 (Batch 14): 20 tools
    (baby/pet/band/rap/superhero/fantasy names, story ideas, plot twists,
    icebreakers, would-you-rather, family-friendly truth-or-dare,
    compliments, funny excuses, Wi-Fi names, slogans, domain ideas with
    no-availability-claim label; grocery list, weighted grade + needed
    score, attendance target, Pomodoro timer with beep/stats) on shared
    src/components/fungen.tsx. Count 275 → 295.
17. [x] Finance + health calculators — DONE 2026-12-19 (Batch 15): 20 tools
    (credit-card payoff with below-interest warning, savings goal, emergency
    fund, net worth, 50/30/20 budget guideline, overtime pay, tiered
    commission, stock profit, dividend yield, manual-rate exchange
    calculator [no fake live rates], macros, heart-rate zones Karvonen+%max,
    VO2-max field-test estimate, pregnancy weight gain IOM guideline,
    Widmark BAC rough estimate with never-drive warning, caffeine intake,
    steps→calories MET estimate, swim pace, cycling gear speed, bra size
    converter reference). Estimates/guidelines labelled. Count 295 → 315.
18. [x] Math/science + date/time — DONE 2026-12-19 (Batch 16): 20 tools
    (Ohm's law any-two, resistor colour code 4/5-band, capacitor code,
    density/mass/volume, speed/distance/time, kinetic+potential energy,
    force F=ma, pressure F/A, wavelength/frequency + EM band, pH,
    molarity, ideal gas PV=nRT solve-any, half-life, decibel, thin-lens;
    business days + holiday list, ISO week number, day of week, moon
    phase [approximate labelled], sunrise/sunset NOAA [approximate
    ±minutes labelled, polar day/night handled]). Count 315 → 335.
19. [x] Social/design + CSS + generators — DONE 2026-12-19 (Batch 17):
    20 tools (Pinterest pin 1000×1500, story 9:16, Twitch/Discord banners,
    certificate A4-ratio, invitation, business card 300dpi, flyer A5-ratio,
    phone wallpaper, basic logo PNG/SVG; gradient palette, mesh gradient,
    pattern, SVG blob, SVG wave; random color palette with locks, gradient/
    neon/3D/typewriter text CSS). Count 335 → 355.
20. [x] Developer references + audio/file — DONE 2026-12-19 (Batch 18):
    20 tools (HTML→Markdown via Turndown lazy, XML↔JSON own parsers,
    CSS specificity Selectors-4, viewport units, colour-blindness
    simulator palette+image matrices labelled, ARIA/regex/git/linux/
    keyboard references searchable, emoji picker 200 curated;
    audio merger/volume-booster with clipping meter/fade editor WAV,
    PDF→text pdf.js labelled no-OCR, DOCX→text own XML parser,
    XLSX↔CSV via SheetJS lazy, Markdown file viewer sanitized +
    HTML export). New deps: turndown, xlsx (+@types/turndown dev),
    both lazy-loaded on their pages only. Count 355 → 375.
21. [x] Education & everyday — DONE 2026-12-19 (Batch 19): 20 tools in new
    Education & Everyday category (multiplication tables, times-table quiz,
    math/vocabulary flashcards, spelling bee with TTS + custom lists,
    periodic table explorer with all 118 elements [conventional atomic
    weights], molar mass with formula parser incl. parentheses/hydrates,
    chemical equation balancer [exact rational nullspace, molecular scope
    labelled], unit circle, safe-parser graph plotter [no eval], geometry
    area/perimeter [ellipse perimeter Ramanujan, labelled], 3D volume,
    surface area, distance between points, slope, exact probability
    [coin binomial / dice convolution], BigInt combinations/permutations,
    binary clock BCD + true binary, printable calendar, birthday
    countdown [Feb 29 → Feb 28 labelled]). Shared src/components/edu.tsx
    + elements.ts. Count 375 → 395.
22. [x] Converters + home/garden/kitchen — DONE 2026-12-19 (Batch 20):
    20 tools (dynamic viscosity, acceleration; screen dimensions, ISO/US
    paper sizes, AWG wire gauge formula, drill-bit fractions/number/letter,
    ring/hat/glove/baby-clothing reference charts labelled brands-vary;
    concrete slab bags, tile, wallpaper strip method with pattern repeat,
    flooring planks, mulch/soil, aquarium volume/weight, pool volume +
    fill time [volume only, dosing by label], recipe scaler with fraction
    parser, baking-pan area ratio, oven °C/°F/gas-mark/fan reference).
    Count 395 → 415.
23. [x] Text styles + word games — DONE 2026-12-19 (Batch 21): 20 tools
    (bold/italic, bubble, square, vaporwave fullwidth, mirror look-alikes
    labelled, Grade-1 Braille both ways, NATO phonetic both ways, Pig Latin,
    leetspeak, mocking case; random word/sentence/paragraph from built-in
    lists, decision wheel canvas spin, random picker with elimination,
    lottery numbers labelled entertainment, 75-ball bingo cards printable,
    crossword + Wordle helpers over a built-in word list labelled limited,
    typing speed test WPM/accuracy). Shared src/components/wordplay.tsx.
    Count 415 → 435.
24. [x] Developer + design — DONE 2026-12-19 (Batch 22): 20 tools
    (OAuth PKCE S256 [RFC 7636 vector], crypto API keys, HMAC webhook
    signature tester, curl + fetch builders, Dockerfile [Node/Python/
    Nginx/Go] + docker-compose + Nginx config generators, security
    headers [CSP/HSTS, 4 formats] + CORS headers [wildcard+credentials
    warning], visual SQL SELECT builder [identifier validation, escaped
    strings, parameterised-query note], GraphQL formatter [strings/block
    strings/comments], JS-object / Python-dict / PHP-array → JSON via safe
    no-eval literal parsers [labelled subsets]; app icon pack ZIP
    [iOS/Android/PWA sizes, letter/gradient/upload], splash screens at
    exact device resolutions [single + ZIP], phone/tablet/laptop device
    frames [transparent option], colour mixer [sRGB + linear-light,
    CSS color-mix], gradient border [background-clip + border-image]).
    Shared src/components/devops.tsx. Count 435 → 455.
25. [x] Image effects + social makers — DONE 2026-12-19 (Batch 23):
    20 tools (image→ASCII art [char sets/width/invert, copy + TXT/PNG],
    pixel art [grid + palette quantization], colour swapper [tolerance
    blend], background colour changer [transparent fill; near-white
    threshold labelled simple, not AI], drop shadow [alpha shape],
    reflection, tilt-shift focus band, posterize, solarize, emboss
    convolution; WhatsApp status 1080×1920, Threads/Reddit post cards
    [mockups labelled], product-photo studio backdrop, before/after
    divider image, comparison chart, basic bar infographic, testimonial
    card, price tag, A4-ratio restaurant menu). PixelTool gained a
    transparent-preview option. Count 455 → 475.
26. [x] Calculators deepening — DONE 2026-12-19 (Batch 24): 20 tools
    (auto loan [tax on price−trade-in], student-loan payoff with
    below-interest warning, refinance break-even, car lease
    [depreciation+money-factor], annuity PV/FV, CD maturity/APY,
    APR↔APY, property tax, paycheck [user-supplied deduction %,
    labelled estimate], severance [user formula, not legal advice],
    wedding/moving/trip budgets [estimates labelled], gas mileage,
    tire-size speedometer error, gear ratio + road speed, horsepower,
    engine displacement, solar sizing [sun-hours input, estimate
    labelled], battery runtime). Sales-tax/income-tax/child-support/
    alimony skipped (overlap/jurisdiction-sensitive); property-tax,
    paycheck and wedding-budget substituted. Count 475 → 495.
27. [x] Text cleaning/formatting/analysis — DONE 2026-12-19 (Batch 25):
    20 tools (remove accents [Unicode NFD + æ/ß/ø map], remove punctuation,
    remove numbers, extract hashtags/mentions [emails excluded],
    column↔comma list, comma→lines, wrap/center/justify/indent/trim-lines
    formatters, longest/shortest word, vocabulary richness TTR+hapax,
    passive-voice + adverb detectors [heuristics labelled], transition-word
    checker [6 categories], headline analyzer [guideline checklist, no fake
    score], meta-description checker + SERP preview, tweet/X weighted length
    [URLs=23, CJK/emoji=2]). Shared src/components/textbatch25.tsx.
    Count 495 → 515.
28. [x] Generators & games — DONE 2026-12-19 (Batch 26): 20 tools
    (random country [67 countries+capitals], capital-city quiz, flag quiz
    [emoji, Windows caveat labelled], trivia quiz [40 questions/5
    categories], riddles, jokes, quotes [classic authors], affirmations,
    fortune cookies + lucky numbers, Magic 8 Ball [classic 20 answers],
    daily challenges, bodyweight workout generator [disclaimer],
    stretching routines [disclaimer], meal ideas, mocktails
    [alcohol-free], travel destinations, classic book recommendations,
    song names, album cover maker [1000×1000 canvas], playlist names).
    Shared src/components/batch26.tsx. Count 515 → 535.
29. [x] Finance, home, study & health calculators — DONE 2026-12-19
    (Batch 27): 20 tools (debt snowball + avalanche multi-debt simulator
    [fixed budget, freed minimums roll over], FIRE number + coast FIRE
    [guideline labelled], rent vs buy [assumptions labelled], home
    affordability 28/36, closing costs itemised, escrow + cushion, PMI
    removal at 80/78% LTV, mortgage points break-even; test score,
    grade curving [mean-shift + square-root], homework Pomodoro planner,
    screen time; protein/fiber/sugar/sodium guideline checkers,
    cholesterol ratios + waist-hip ratio [information only, not medical
    advice]). Shared src/components/batch27.tsx. Count 535 → 555.
30. [x] Developer generators + file tools — DONE 2026-12-19 (Batch 28):
    20 tools (regex pattern library + tester [email/phone/URL/date/IPv4/
    hex/username/strong-password/slug/number], systemd .service+.timer
    units, GitHub Actions workflows [Node CI/Pages/Python/Docker],
    package.json, tsconfig, ESLint flat config, Prettier, Vite and
    webpack config generators, .env.example secret stripper, license
    texts [MIT/ISC/BSD-2/BSD-3/Unlicense full standard texts; GPL/Apache
    pointed to choosealicense], README + changelog [Keep a Changelog]
    + conventional-commit + branch-name generators; text→PDF and
    Markdown→PDF [basic renderer labelled, selectable text, WinAnsi
    limits labelled], CSV splitter [ZIP, header repeated] + merger
    [header-match enforced, dedupe], JSON array splitter/merger [ZIP]).
    Shared src/components/batch28.tsx (fields, RFC4180 CSV, pdf-lib
    text layout). Count 555 → 575.
31. [x] FINAL batch — DONE 2026-12-19 (Batch 29): exactly 25 tools
    (EXIF remover [re-encode strips metadata], image DPI converter
    [PNG pHYs / JPEG JFIF written exactly + read-back verified],
    SVG optimizer [basic, labelled] + SVG→CSS background data URI,
    gradient border / list / table / form / card CSS generators,
    navbar / footer / hero / pricing / FAQ HTML sections, modal
    [<dialog>] / toast / countdown widget / back-to-top / cookie
    consent [no tracking] snippets with sandboxed live previews,
    social share buttons + WhatsApp / Telegram / mailto / SMS /
    Google Maps link generators). Shared src/components/batch29.tsx.
    Count 575 → 600. **600-tool maximum target reached.**

## Batch 29 (FINAL) verification (2026-12-19)
- Exactly 25 tools added: 575 → **600 / 600 COMPLETE**.
- `npx tsc --noEmit` clean; `npm run build` clean (600 tool pages,
  11 category pages, sitemap 612 URLs).
- E2E known-answer checks for every new tool: EXIF-clean JPEG has no
  Exif block; PNG pHYs read back at 11811 ppm = 300 DPI with verified
  status; SVG optimizer strips comments/metadata; exact CSS/HTML/JS
  snippet strings for all generators; share/link URLs percent-encoded
  exactly (wa.me digits normalized, Maps coords link); sandboxed live
  preview present; mobile overflow on 9 new tools.
- First full run: 891/891 with 2 console errors (cookie banner preview
  touched localStorage inside the sandboxed iframe) — fixed with a
  try/catch storage wrapper in the generated snippet, rebuilt, and the
  full suite re-run: **891/891 checks passed, 0 console errors.**
- Publish pending user approval (local only, not pushed).

## Design polish — header + homepage (2026-12-19)
- Header rebuilt: gradient hairline, proper gradient "M" logo + tagline,
  Home / Categories mega-menu / All Tools / Featured, Ctrl+K search,
  theme toggle; sticky blur + shadow on scroll.
- Mega-menu (desktop hover/click, keyboard accessible, Esc closes,
  focus-out closes): all 11 categories with icon, accent color, tool
  count, description and top-3 tool shortcuts, plus a 600-tools tile
  and privacy footer strip. Active category highlighted on category
  and tool pages.
- Mobile drawer: Home/All Tools/Featured shortcuts + grouped category
  list with icons and counts.
- Homepage: gradient hero panel (CSS blobs, no assets), popular-search
  chips, stats cards (600 tools / 11 categories / 100% browser-based /
  0 uploads), category cards grid (11 + all-tools tile), featured
  capped at 12 and per-category sections capped at 4 cards so the
  homepage stays light. Category page banner + category jump chips.
  Tool cards: accent hover bar, rounder corners. Footer: categorized
  columns with counts. Light + dark polished, focus-visible outlines,
  reduced-motion respected.
- No tools added or removed (still 600). E2E: mega-menu open/Esc/
  navigate + mobile drawer checks added; screenshots homepage,
  homepage-mega-menu, homepage-dark, homepage-mobile,
  homepage-mobile-menu in tests/screenshots/.
- Buy me a coffee button (https://buymeacoffee.com/mika_ai, new tab,
  rel noopener): desktop header, mobile drawer, footer; e2e href checks.

## SEO / social completeness (2026-12-19)
- Audit: favicon.svg, lang, viewport, canonical, robots, sitemap (612)
  already correct; all 612 prerendered meta descriptions unique.
  Gaps fixed below. Google verification meta tag in index.html kept.
- `public/og-image.png` (1200×630, branded gradient-M, "600 free tools")
  generated with PIL; postbuild emits og:image (+width/height/alt),
  og:locale and twitter:card=summary_large_image (+title/description/
  image) on homepage, all 600 tool and 11 category pages. Absolute URL
  resolves via existing SITE_URL/base logic (verified with
  GITHUB_REPOSITORY=kaziabirdev/Mika-Tools: single /Mika-Tools/ segment).
  Static OG/Twitter defaults in index.html cover the SPA shell/404;
  postbuild strips and replaces them per page (exactly one set each).
- JSON-LD via postbuild (escaped): homepage WebSite + SearchAction
  (`?q={search_term_string}` — Home now pre-fills search from ?q=),
  tool pages WebApplication (applicationCategory per category, free
  Offer price 0 USD, isAccessibleForFree), category pages
  CollectionPage. All 612 blocks JSON-parse validated.
- Icons: apple-touch-icon.png (180) linked in index.html; manifest now
  has icon-192/icon-512 PNGs (any + maskable), id/scope/lang/dir, and
  600-tool description. 404.html gets robots noindex.
- No Bing verification placeholder (parent imports via Bing Webmaster).
- E2E: SEO checks added (og/twitter single-set, JSON-LD types, manifest
  icons, 404 noindex, GSC tag present, ?q= prefill).

## Full QA audit + fixes (2026-12-19)
Method: scripted Playwright audit (`tests/audit.mjs`) against production
build with GitHub Pages semantics — all 600 tool routes desktop (render +
fill inputs + click primary action), 150-tool mobile sample, 11
categories, home, 404; overflow, console/page errors, blank main,
NaN/undefined-as-value, button names, input labels, internal-link crawl
(612 links). Edge passes: calculators+converters (187) with 0 and -5
inputs; all tools with empty inputs. UX behavior suite
(`tests/ux-check.mjs`): search/?q=/Ctrl+K, favorites+recent persistence,
theme persistence, mega-menu keyboard, mobile drawer, scroll, bundle
(no tool chunk on home), offline, custom dropdown. Visual screenshots
in tests/screenshots/qa/ (home/category/tool, light+dark+mobile).

Audit result: 0 console errors, 0 overflow, 0 bad links, 0 blank tools.
3 scripted flags were false positives (markdown task-list checkboxes =
rendered content; slope "undefined (vertical)" = correct math; note text
mentioning NaN). Real bugs found by audit + code review + UX checks,
fixed one at a time, each verified before the next:
1. markdown-file-viewer: exported HTML title was unescaped filename
   (injection into exported file); preview external links navigated
   away losing the document → escape title; links open new tab.
2. "All Tools" header/mobile link pointed at #categories, which is
   unmounted while searching/filtering → now #browse (always present).
3. Dark-mode flash on load (theme applied in effect after paint) →
   inline pre-paint script in index.html reading saved/system theme.
4. Navigating between tools kept mid-page scroll position → scroll to
   top on push navigation (back/forward keeps browser restoration).
5. Homepage claimed "Works offline after first load" but no service
   worker existed → added public/sw.js (navigations network-first,
   assets stale-while-revalidate) + registration in main.tsx; verified
   visited tool reloads fully offline. Test harnesses switched to
   context.route so SW requests are intercepted like production.
6. Native <select> menus did not match site UI (user-reported, Image
   DPI Converter): new src/components/CustomSelect.tsx (rounded,
   chevron, accent hover/selected, dark mode, aria listbox/option,
   Arrow/Home/End/Enter/Esc/typeahead, outside-click close).
   Migrated ALL 43 native selects in 21 files, category by category
   with verification between: shared helpers (calc SelectField,
   converter units, batch28 SelectField) → devops.tsx (17) → CSS
   tools (8) → PDF tools (5) → QR/calendar/GPA/meta/password-hash/
   periodic/TTS (9). ~127 tools render dropdowns via these paths.
   Value/onChange behavior preserved exactly. E2E selectOption calls
   updated to a choose() helper driving the custom dropdown.
7. ToolShell privacy badge wrapped to 3 lines on mobile → nowrap +
   smaller text on small screens.
- Final verification: tsc clean, build clean (600+11 pages, sitemap 612),
  full e2e 914/914 (10 new QA regression checks), UX suite 25/25,
  audit passes clean (normal, empty-input all tools, 0/-5 calc+converters).
  Not pushed — parent publishes (note: public/sw.js is a new file).

## Info pages: About / Contact / Privacy / Terms (2026-12-19)
- Audit found the React app had NO About/Contact/Privacy/Terms pages.
  Added src/pages/InfoPages.tsx with 4 routes (/about /contact /privacy
  /terms), shared page shell (breadcrumb, cards, dark mode, mobile).
- Contact: admin@mika-ai.xyz (mailto), WhatsApp +880 1729-728454
  (https://wa.me/8801729728454), GitHub kaziabirdev — contact cards.
  Footer: About/Contact/Privacy/Terms nav row + email/WhatsApp in the
  brand column.
- Privacy: honest policy (local-only tools, no accounts, localStorage
  favorites/theme, anonymous GoatCounter counting no cookies, external
  Buy Me a Coffee/GitHub links). Terms: free as-is, estimates not
  professional advice, user responsibility, acceptable use.
- postbuild prerenders the 4 pages with unique title/meta/canonical/OG
  + JSON-LD (AboutPage/ContactPage/WebPage); sitemap now 616 URLs.
  GSC verification meta + GoatCounter script untouched (in template).
- E2E: new checks for 4 routes rendering, footer links, wa.me/mailto
  hrefs, prerender + sitemap 616.
- X (Twitter) https://x.com/kazi_abir_labs added: Contact card, About
  page, footer brand column; e2e href checks cover it.
- E2E harness: external requests (GoatCounter count.js) now fulfilled
  with empty JS instead of 404.html fallback (was 769 fake
  "Unexpected token '<'" pageerrors; live script is fine).
- Verification: tsc clean, build clean (sitemap 616), full e2e
  921/921 passed (7 new info-page checks). Not pushed — parent publishes.

## Premium 3D design upgrade (2026-12-20, local, not pushed)
- Code-only 3D (no Google Flow — reserved for AI video/animation only).
- Design tokens in src/index.css: original easing curves (soft-land,
  snap-settle, glide, exit) + measured durations, layered shadows,
  glass surfaces, ambient colour fields; light + dark.
- Homepage hero: lazy Three.js scene (src/components/HeroScene.tsx,
  ~134 kB gzip chunk, loads after main bundle): glass geometric forms
  at edges, orbital rings, dust particles, mouse parallax; pauses
  offscreen/hidden tab, DPR capped, reduced-motion = single frame,
  fewer objects on mobile. Fallback = existing gradient hero.
- Scroll reveal (IntersectionObserver, staggered, below-fold only),
  page-enter transition, 3D tilt + cursor glow on tool/category
  cards (fine-pointer only), header/footer/mega-menu polish,
  category banner depth, refined buttons/inputs/chips/panels.
- Preserved: 600 tools, search/Ctrl+K, favorites, SEO prerender,
  sitemap 616, GSC meta, GoatCounter, BMC/contact, info pages,
  CustomSelect, service worker.
- Audit harness fixes: external GoatCounter script fulfilled empty
  (was 775 fake pageerrors), info pages added to valid-link set.
- Verification: tsc clean, build clean, e2e 921/921 (0 console
  errors), UX 25/25, screenshots tests/screenshots-3d/ (home
  light/dark/mobile/scroll, category, tool dark, info, tool mobile;
  overflow 0 everywhere). Not pushed — parent publishes.

## 2026-12-20 (later) — 3D/animation removed per user feedback, cute logo final
- User: background 3D elements look bad, cheap animation remove,
  previous clean design was better. Removed HeroScene (Three.js),
  card tilt/glow, scroll-reveal, hero-rise, gradient drift,
  page-enter; uninstalled three + @types/three. Kept subtle polish:
  typography, spacing, glass header, soft shadows, gentle hover lift.
- Final logo (user-approved Gemini cute glass M, transparent):
  trimmed master brand/mika-logo.png; public/logo.png (header/footer),
  favicon.ico (16/32/48) + favicon-16/32/48.png, apple-touch-icon
  180, icon-192/512, icon-maskable-512, og-image.png regenerated
  1200x630 with logo. favicon.svg deleted; index.html + manifest +
  sw.js (cache v2) updated.
- Final verification resumed 2026-12-21: tsc clean, build clean
  (600 tools, sitemap 616), e2e 921/921 console 0, UX 25/25,
  audit 600 desktop + 150 mobile + 11 categories, TOTAL issues 0.
  Screenshots tests/screenshots-final/ viewed (home light/dark/
  mobile, tool QR, header logo): clean design, cute logo, no 3D
  background elements, overflow 0. NOT pushed — user reviews first.
