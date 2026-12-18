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

## Tool catalog (35 tools, 7 categories)
Text: case-converter, word-counter, diff-checker, whitespace-cleaner
Image: image-compressor, image-resizer-cropper, image-filters-censor, image-format-converter
PDF: pdf-merger, pdf-splitter, images-to-pdf
Social: code-to-image, chat-mockup-generator
Developer: json-formatter, base64-url-tool, jwt-decoder, css-generator
Color/QR/Security: qr-generator, color-palette-tool, password-hash-generator
Calculators (Batch 1): age-calculator, bmi-calculator, percentage-calculator,
loan-emi-calculator, discount-calculator, gst-vat-calculator, tip-calculator,
compound-interest-calculator, simple-interest-calculator, gpa-calculator,
unit-price-calculator, salary-calculator, fuel-cost-calculator,
date-difference-calculator, time-duration-calculator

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

## Long-term expansion roadmap: 35 → 600 tools
User target (2026-12-18): maximum 600 tools, built slowly, quality first,
one task finished 100% before starting the next. Accuracy rule: any tool
that cannot be 100% accurate in-browser is skipped, never approximated.
Current count: **35 / 600**.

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
2. Converters (length, weight, temperature, data size, speed, area, volume,
   time, number bases, Roman numerals, morse…) — config-driven converter engine.
3. Text expansion (slug, lorem ipsum, reverse, duplicate remover, line tools,
   fancy fonts, emoji remover, text repeater, sort/shuffle lines…).
4. Developer expansion (URL/HTML encode, hash variants, UUID, regex tester,
   cron explainer, chmod calculator, meta tags, robots.txt, minifiers…).
5. Image expansion (rotate/flip, watermark, meme, color picker from image,
   palette extractor, SVG→PNG, favicon maker, round corners, blur…).
6. PDF expansion (rotate pages, delete pages, page numbers, metadata,
   PDF→images where accurate…).
7. CSS/design (border-radius, flexbox/grid playgrounds, text-shadow,
   glassmorphism, clip-path, animation, color shades…).
8. Generators (password variants, username, business name, QR variants,
   barcode, placeholder image, favicon, sitemap, .htaccess…).
9. Date/time & math (days between, timezone, stopwatch, percentage change,
   fractions, prime checker, factorial, statistics…).
10. Social/mockup expansion (tweet card, YouTube thumbnail text, Instagram
    post, quote card, code themes…) + security (strength checker, TOTP demo…).
Repeat category deepening until 600 accurate tools or the accurate-tool
space is exhausted — whichever comes first. Count tracked here after each batch.
