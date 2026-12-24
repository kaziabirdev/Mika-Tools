import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowRight, ChevronDown, ChevronRight, Coffee, Grid2x2, Menu, Moon, Search, ShieldCheck, Sun, X,
} from 'lucide-react';
import { SITE } from '../config/site';
import { CATEGORIES } from '../registry/categories';
import { TOOLS, toolBySlug, toolsByCategory } from '../registry/tools';
import { useTheme } from '../hooks/useLocalStorage';
import CommandSearch from './CommandSearch';

const POPULAR_FOOTER_LINKS = [
  { slug: 'pdf-merger', name: 'PDF Merger' },
  { slug: 'image-compressor', name: 'Image Compressor' },
  { slug: 'qr-generator', name: 'QR Code Generator' },
  { slug: 'json-formatter', name: 'JSON Formatter' },
  { slug: 'word-counter', name: 'Word Counter' },
  { slug: 'age-calculator', name: 'Age Calculator' },
  { slug: 'bmi-calculator', name: 'BMI Calculator' },
  { slug: 'base64-url-tool', name: 'Base64 & URL Tool' },
] as const;

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}logo.png`}
      width={size}
      height={size}
      alt="Mika Tools logo"
      className="shrink-0 object-contain"
      style={{ width: size, height: size }}
    />
  );
}

function topTools(categoryId: string) {
  const tools = toolsByCategory(categoryId);
  const featured = tools.filter((t) => t.featured);
  return [...featured, ...tools.filter((t) => !t.featured)].slice(0, 3);
}

export default function Layout({ children }: { children: ReactNode }) {
  const { dark, toggle } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const megaButtonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const location = useLocation();

  // Which category is the visitor in? Works on category pages and tool pages.
  const activeCategoryId = useMemo(() => {
    const cat = location.pathname.match(/^\/category\/([^/]+)/);
    if (cat) return CATEGORIES.find((c) => c.slug === cat[1])?.id;
    const tool = location.pathname.match(/^\/tools\/([^/]+)/);
    if (tool) return toolBySlug(tool[1])?.categoryId;
    return undefined;
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
      if (e.key === 'Escape') {
        if (megaOpen) { setMegaOpen(false); megaButtonRef.current?.focus(); }
        setMenuOpen(false);
      }
    };
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
    };
  }, [megaOpen]);

  // Close menus on navigation.
  useEffect(() => { setMegaOpen(false); setMenuOpen(false); }, [location.pathname]);

  // New page starts at the top (related-tool clicks used to land mid-page).
  // Back/forward keeps the browser's own scroll restoration.
  const popRef = useRef(false);
  useEffect(() => {
    const onPop = () => { popRef.current = true; };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const firstPath = useRef(true);
  useEffect(() => {
    if (firstPath.current) { firstPath.current = false; return; }
    if (popRef.current) { popRef.current = false; return; }
    if (!location.hash) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname, location.hash]);

  // Smooth-scroll to in-page anchors (/#categories, /#featured).
  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const t = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return () => window.clearTimeout(t);
  }, [location.hash, location.pathname]);

  const openMega = () => { window.clearTimeout(closeTimer.current); setMegaOpen(true); };
  const scheduleCloseMega = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMegaOpen(false), 180);
  };

  const navLinkClass = (active: boolean) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
      active
        ? 'bg-neutral-100 text-neutral-900 dark:bg-white/10 dark:text-zinc-100'
        : 'text-muted-2 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-white/5 dark:hover:text-zinc-100'
    }`;

  const coffeeOutlineClass =
    'items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-sm font-semibold text-amber-800 transition-colors duration-150 hover:bg-amber-100 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300 dark:hover:bg-amber-400/15';

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="skip-link">Skip to content</a>

      <header
        className={`sticky top-0 z-50 border-b border-neutral-200/80 bg-white/90 backdrop-blur transition-shadow duration-200 dark:border-white/10 dark:bg-[#0a0a10]/90 ${
          scrolled
            ? 'shadow-[0_1px_3px_rgb(20_20_26/0.06),0_8px_20px_-14px_rgb(20_20_26/0.12)] dark:shadow-[0_1px_3px_rgb(0_0_0/0.4),0_10px_24px_-14px_rgb(0_0_0/0.6)]'
            : ''
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-3 sm:px-6">
          <Link to="/" className="group flex shrink-0 items-center gap-2.5" aria-label={`${SITE.name} home`}>
            <Logo />
            <span className="leading-none">
              <span className="block text-lg font-extrabold tracking-tight text-neutral-900 dark:text-zinc-100">
                Mika <span className="text-violet-700 dark:text-violet-400">Tools</span>
              </span>
              <span className="mt-0.5 hidden text-[11px] font-medium tracking-wide text-muted-2 xl:block">
                {TOOLS.length} free tools · private by design
              </span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav className="ml-3 hidden items-center gap-1 lg:flex" aria-label="Primary">
            {/* Categories mega-menu (disclosure pattern) */}
            <div
              ref={megaRef}
              className="relative"
              onMouseEnter={openMega}
              onMouseLeave={scheduleCloseMega}
              onBlur={(e) => { if (!megaRef.current?.contains(e.relatedTarget as Node)) setMegaOpen(false); }}
            >
              <button
                ref={megaButtonRef}
                type="button"
                aria-haspopup="true"
                aria-expanded={megaOpen}
                aria-controls="categories-mega-menu"
                aria-label="Browse categories"
                onClick={() => setMegaOpen((o) => !o)}
                className={navLinkClass(megaOpen || !!activeCategoryId)}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Grid2x2 className="h-4 w-4" aria-hidden="true" /> Categories
                  <ChevronDown className={`h-4 w-4 transition-transform duration-150 ${megaOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                </span>
              </button>

              {megaOpen && (
                <div
                  id="categories-mega-menu"
                  className="mega-panel absolute left-1/2 top-full z-50 mt-3 w-[min(56rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl dark:border-white/10 dark:bg-[#13131b]"
                >
                  <div className="grid max-h-[calc(100vh-7rem)] grid-cols-2 gap-1 overflow-y-auto overscroll-contain p-3 xl:grid-cols-3">
                    {CATEGORIES.map((c) => {
                      const Icon = c.icon;
                      const count = toolsByCategory(c.id).length;
                      const active = activeCategoryId === c.id;
                      return (
                        <div
                          key={c.id}
                          className={`rounded-xl p-3 transition-colors duration-150 hover:bg-neutral-50 dark:hover:bg-white/5 ${
                            active ? 'bg-neutral-100 ring-1 ring-neutral-300 dark:bg-white/10 dark:ring-white/15' : ''
                          }`}
                        >
                          <Link
                            to={`/category/${c.slug}`}
                            aria-label={`${c.name}, ${count} tools`}
                            aria-current={active ? 'page' : undefined}
                            className="group flex items-center gap-3"
                          >
                            <span
                              className="accent-text grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-transform duration-150 group-hover:scale-105"
                              style={{
                                '--accent-text': c.accentText,
                                '--accent-text-dark': c.accentTextDark,
                                background: `${c.accent}1f`,
                              } as CSSProperties}
                            >
                              <Icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span className="min-w-0">
                              <span className="flex items-center gap-2 font-semibold leading-tight text-neutral-900 dark:text-zinc-100">
                                <span className="truncate">{c.name}</span>
                                <span className="shrink-0 rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-neutral-600 dark:bg-white/10 dark:text-zinc-300">{count}</span>
                              </span>
                              <span className="mt-0.5 line-clamp-1 block text-xs text-muted-2">{c.description}</span>
                            </span>
                          </Link>
                          <div className="mt-2 flex flex-wrap gap-1 pl-[3.25rem]">
                            {topTools(c.id).map((t) => (
                              <Link
                                key={t.slug}
                                to={`/tools/${t.slug}`}
                                className="rounded-full border border-neutral-200 bg-white px-2 py-0.5 text-[11px] font-medium text-neutral-700 transition-colors duration-150 hover:border-violet-400 hover:text-violet-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:border-violet-400/60 dark:hover:text-violet-300"
                              >
                                {t.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                    {/* All-tools tile completes the grid */}
                    <Link
                      to="/#categories"
                      className="group flex flex-col justify-center rounded-xl bg-neutral-900 p-4 text-white transition-colors duration-150 hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-zinc-100"
                    >
                      <span className="text-2xl font-extrabold tabular-nums">{TOOLS.length} tools</span>
                      <span className="mt-1 text-sm text-zinc-300 dark:text-neutral-600">Browse every category, all free and private.</span>
                      <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold">
                        View all <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </Link>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-neutral-200 bg-neutral-50 px-5 py-3 text-xs font-medium text-muted-2 dark:border-white/10 dark:bg-[#0c0c12]">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" /> 100% browser-based — no uploads, no sign-up
                    </span>
                    <span className="hidden sm:inline">Press Ctrl K to search everything</span>
                  </div>
                </div>
              )}
            </div>

            <Link to="/#popular" className={navLinkClass(false)}>Popular</Link>
            <Link to="/#browse" className={navLinkClass(false)}>All Tools</Link>
            <NavLink to="/privacy" className={({ isActive }) => navLinkClass(isActive)}>Privacy</NavLink>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <a
              href="https://buymeacoffee.com/mika_ai"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Buy me a coffee (opens in a new tab)"
              className={`hidden shrink-0 xl:inline-flex ${coffeeOutlineClass}`}
            >
              <Coffee className="h-4 w-4" aria-hidden="true" /> Buy me a coffee
            </a>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 transition-colors duration-150 hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-900 dark:border-white/10 dark:bg-[#13131b] dark:text-zinc-200 dark:hover:border-white/20 dark:hover:bg-white/5 dark:hover:text-white"
              aria-label="Search tools"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden md:inline">Search {TOOLS.length} tools</span>
              <kbd className="hidden rounded-md border border-neutral-200 bg-neutral-100 px-1.5 py-0.5 text-[11px] font-semibold text-muted-2 md:inline dark:border-white/10 dark:bg-white/5">Ctrl K</kbd>
            </button>
            <button
              type="button"
              onClick={toggle}
              aria-label="Toggle theme"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-neutral-200 bg-white text-neutral-700 transition-colors duration-150 hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-900 dark:border-white/10 dark:bg-[#13131b] dark:text-zinc-200 dark:hover:border-white/20 dark:hover:bg-white/5 dark:hover:text-white"
            >
              {dark ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-neutral-200 bg-white text-neutral-700 transition-colors duration-150 hover:bg-neutral-50 dark:border-white/10 dark:bg-[#13131b] dark:text-zinc-200 dark:hover:bg-white/5 lg:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {menuOpen && (
          <div id="mobile-menu" className="mega-menu max-h-[calc(100vh-4.5rem)] overflow-y-auto overscroll-contain border-t border-neutral-200 bg-white px-4 py-4 dark:border-white/10 dark:bg-[#0a0a10] lg:hidden">
            <div className="mb-3 grid grid-cols-3 gap-2">
              <Link
                to="/#popular"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-center text-sm font-semibold text-neutral-900 transition-colors hover:bg-neutral-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 dark:hover:bg-white/10"
              >
                Popular
              </Link>
              <Link
                to="/#browse"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-center text-sm font-semibold text-neutral-900 transition-colors hover:bg-neutral-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 dark:hover:bg-white/10"
              >
                All Tools
              </Link>
              <Link
                to="/privacy"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-center text-sm font-semibold text-neutral-900 transition-colors hover:bg-neutral-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 dark:hover:bg-white/10"
              >
                Privacy
              </Link>
            </div>
            <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-muted-2">Categories · {TOOLS.length} tools</p>
            <nav aria-label="Categories mobile" className="grid gap-1 sm:grid-cols-2">
              {CATEGORIES.map((c) => {
                const Icon = c.icon;
                const active = activeCategoryId === c.id;
                return (
                  <NavLink
                    key={c.id}
                    to={`/category/${c.slug}`}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold transition-colors duration-150 hover:bg-neutral-100 dark:hover:bg-white/5 ${
                      active
                        ? 'bg-neutral-100 text-neutral-900 dark:bg-white/10 dark:text-zinc-100'
                        : 'text-neutral-800 dark:text-zinc-200'
                    }`}
                  >
                    <span
                      className="accent-text grid h-9 w-9 shrink-0 place-items-center rounded-lg"
                      style={{
                        '--accent-text': c.accentText,
                        '--accent-text-dark': c.accentTextDark,
                        background: `${c.accent}1f`,
                      } as CSSProperties}
                    >
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1 truncate">{c.name}</span>
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-neutral-600 dark:bg-white/10 dark:text-zinc-300">{toolsByCategory(c.id).length}</span>
                    <ChevronRight className="h-4 w-4 text-neutral-400 dark:text-zinc-500" aria-hidden="true" />
                  </NavLink>
                );
              })}
            </nav>
            <p className="mt-4 flex items-center gap-1.5 px-1 text-xs text-muted-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" /> Every tool runs in your browser — files never leave your device.
            </p>
            <a
              href="https://buymeacoffee.com/mika_ai"
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-4 flex justify-center py-3 ${coffeeOutlineClass}`}
            >
              <Coffee className="h-4 w-4" aria-hidden="true" /> Buy me a coffee
            </a>
          </div>
        )}
      </header>

      <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">{children}</main>

      <footer className="mt-10 pb-4 sm:pb-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="overflow-hidden rounded-[2rem] bg-[#0c0c12] text-zinc-300">
            <div className="px-6 pt-12 pb-10 sm:px-10">
              <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr]">
                {/* Brand column */}
                <div>
                  <div className="flex items-center gap-2.5 font-extrabold">
                    <Logo size={34} />
                    <span className="text-lg tracking-tight text-white">
                      Mika <span className="text-violet-400">Tools</span>
                    </span>
                  </div>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-400">{SITE.description}</p>
                  <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> {TOOLS.length} tools · 100% private
                  </p>
                  <div className="mt-4 space-y-1 text-sm">
                    <a className="block text-zinc-300 transition-colors hover:text-white" href="mailto:admin@mika-ai.xyz">
                      admin@mika-ai.xyz
                    </a>
                    <a
                      className="block text-zinc-300 transition-colors hover:text-white"
                      href="https://wa.me/8801729728454"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      WhatsApp: +880 1729-728454
                    </a>
                    <a
                      className="block text-zinc-300 transition-colors hover:text-white"
                      href="https://x.com/kazi_abir_labs"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      X: @kazi_abir_labs
                    </a>
                  </div>
                  <p className="mt-5 max-w-sm text-xs leading-relaxed text-zinc-400">
                    Every tool runs 100% in your browser. Files and text are never uploaded,
                    there are no accounts and no tracking of your content. We only count
                    anonymous visits (GoatCounter, no cookies) to see which tools help most.
                  </p>
                </div>

                {/* Categories column */}
                <div>
                  <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-500">Categories</h3>
                  <ul className="space-y-2 text-sm">
                    {CATEGORIES.map((c) => (
                      <li key={c.id}>
                        <Link className="inline-flex items-center gap-2 text-zinc-300 transition-colors hover:text-white" to={`/category/${c.slug}`}>
                          <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: c.accent }} aria-hidden="true" />
                          <span>{c.name}</span>
                          <span className="text-xs tabular-nums text-zinc-500">{toolsByCategory(c.id).length}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Popular tools column */}
                <div>
                  <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-500">Popular tools</h3>
                  <ul className="space-y-2 text-sm">
                    {POPULAR_FOOTER_LINKS.map((t) => (
                      <li key={t.slug}>
                        <Link className="text-zinc-300 transition-colors hover:text-white" to={`/tools/${t.slug}`}>
                          {t.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Company column */}
                <div>
                  <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-500">Company</h3>
                  <nav aria-label="Site pages">
                    <ul className="space-y-2 text-sm">
                      <li><Link className="text-zinc-300 transition-colors hover:text-white" to="/about">About</Link></li>
                      <li><Link className="text-zinc-300 transition-colors hover:text-white" to="/contact">Contact</Link></li>
                      <li><Link className="text-zinc-300 transition-colors hover:text-white" to="/privacy">Privacy Policy</Link></li>
                      <li><Link className="text-zinc-300 transition-colors hover:text-white" to="/terms">Terms of Use</Link></li>
                    </ul>
                  </nav>
                  <div className="mt-5 flex flex-col items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSearchOpen(true)}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-transparent px-4 py-2 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/5 hover:text-white"
                    >
                      <Search className="h-3.5 w-3.5" aria-hidden="true" /> Search all {TOOLS.length} tools
                    </button>
                    <a
                      href="https://buymeacoffee.com/mika_ai"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-400/15"
                    >
                      <Coffee className="h-3.5 w-3.5" aria-hidden="true" /> Buy me a coffee
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-6 py-5 text-xs text-zinc-500 sm:px-10">
              <p>© {new Date().getFullYear()} Mika Tools — {TOOLS.length} free tools, private by design.</p>
              <p>All processing happens in your browser.</p>
            </div>

            <div aria-hidden="true" className="overflow-hidden px-2">
              <div className="footer-wordmark -mb-[0.18em] text-center">Mika Tools</div>
            </div>
          </div>
        </div>
      </footer>

      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
