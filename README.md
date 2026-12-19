# Mika Tools

Free all-in-one online tools that run **100% in your browser** — no uploads,
no sign-up, no ads, no server. Built with Vite + React + TypeScript + Tailwind CSS.

**515 tools across 11 categories:** text, image, PDF, social mockups, calculators,
converters, generators, developer/CSS, color/QR/security, audio & file, and
education & everyday. Every tool is code-split and lazy-loaded,
so heavy libraries (pdf-lib, image compression, QR) never load on the homepage.

## Local development

```bash
npm install
npm run dev        # start dev server
npx tsc --noEmit   # typecheck
npm run build      # production build + SEO prerender into dist/
npm run preview    # preview the production build
npm run test:e2e   # real-browser E2E tests (Playwright, all 515 tools)
```

E2E tests (`tests/e2e.mjs`) drive the production build in headless Chromium:
homepage search/Ctrl+K/favorites/theme, every tool end-to-end with real file
uploads and download verification (PDF page counts, ZIP contents, PNG magic
bytes, SHA-256 known vector), console-error capture, and a 390px mobile
overflow check. Set `CHROMIUM_PATH` to use a system Chromium instead of
Playwright's bundled one.

## Deploy to GitHub Pages (1 step)

1. Push this repo to GitHub, then go to **Settings → Pages → Source: GitHub Actions**.

That's it. `.github/workflows/deploy.yml` builds and deploys on every push to
`main`. The Vite `base` path is derived automatically from
`GITHUB_REPOSITORY`, so the site works at `https://<user>.github.io/<repo>/`
with no configuration. For a custom domain, set the repository variable
`CUSTOM_DOMAIN=true` (Settings → Secrets and variables → Actions → Variables).

The build also prerenders a static HTML file per tool/category route with
unique title/meta/Open Graph tags, plus `404.html`, `sitemap.xml` and
`robots.txt` — so direct links and refreshes never 404 and every tool is
indexable.

## Add a new tool (2 steps)

1. Create `src/tools/<slug>/index.tsx` with a default-exported React component.
   Shared building blocks: `src/components/ui/primitives.tsx`
   (`Dropzone`, `CopyButton`, `DownloadButton`, `useToast`) and
   `src/lib/utils.ts`. Use the `.panel`, `.input`, `.btn-primary`,
   `.btn-secondary`, `.chip` classes for a consistent look.
2. Add one metadata entry to `src/registry/tools-meta.json` and one lazy
   import line in `src/registry/tools.ts`.

The homepage, search (Ctrl+K), category pages, favorites, related tools,
how-to/FAQ sections and SEO prerender all pick it up automatically.

## Rename the brand

Edit `SITE.name` in `src/config/site.ts` (one line). Also update
`SITE.url` there and `SITE_URL` in `scripts/postbuild.mjs` to your real
domain for correct canonical/sitemap URLs.

## Privacy

All processing is client-side: files and text never leave the device.
Favorites, recent tools and theme preference are stored in `localStorage` only.
