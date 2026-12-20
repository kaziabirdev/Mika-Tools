import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowRight, ChevronDown, ChevronRight, Coffee, Grid2x2, Home, Menu, Moon, Search, ShieldCheck, Star, Sun, X,
} from 'lucide-react';
import { SITE } from '../config/site';
import { CATEGORIES } from '../registry/categories';
import { TOOLS, toolBySlug, toolsByCategory } from '../registry/tools';
import { useTheme } from '../hooks/useLocalStorage';
import CommandSearch from './CommandSearch';

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0 drop-shadow-md transition-transform duration-500 [transition-timing-function:cubic-bezier(0.34,1.4,0.64,1)] group-hover:-rotate-6 group-hover:scale-105">
      <defs>
        <linearGradient id="mika-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ec4899" />
          <stop offset="0.55" stopColor="#a855f7" />
          <stop offset="1" stopColor="#6d28d9" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#mika-grad)" />
      {/* Bold geometric M */}
      <path d="M13 47V17h8.5L32 30.5 42.5 17H51v30h-9.5V29.5L32 41l-9.5-11.5V47z" fill="#fff" />
    </svg>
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

  // Scroll reveal: below-fold [data-reveal] elements rise in with a soft
  // landing as they enter; in-view content is never hidden. Stagger is
  // capped so long grids don't cascade forever.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting) {
            (en.target as HTMLElement).classList.remove('reveal-pending');
            io.unobserve(en.target);
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.04 },
    );
    const scan = () => {
      let stagger = 0;
      document.querySelectorAll<HTMLElement>('[data-reveal]:not(.reveal-seen)').forEach((el) => {
        el.classList.add('reveal-seen');
        const r = el.getBoundingClientRect();
        if (r.top > window.innerHeight * 0.92) {
          el.style.transitionDelay = `${Math.min(stagger++ % 8, 7) * 45}ms`;
          el.classList.add('reveal-pending');
          io.observe(el);
        }
      });
    };
    scan();
    // Only rescan (debounced) when new reveal elements actually arrive —
    // tool pages mutate the DOM constantly and must stay fast.
    let queued = false;
    const mo = new MutationObserver((records) => {
      if (queued) return;
      const relevant = records.some((r) =>
        [...r.addedNodes].some(
          (n) => n instanceof HTMLElement && (n.hasAttribute('data-reveal') || n.querySelector?.('[data-reveal]')),
        ),
      );
      if (!relevant) return;
      queued = true;
      window.setTimeout(() => { queued = false; scan(); }, 120);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [location.pathname]);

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
    `rounded-full px-3.5 py-2 text-sm font-semibold transition hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-violet-300 ${
      active ? 'bg-violet-500/10 text-violet-700 dark:text-violet-300' : 'opacity-75 hover:opacity-100'
    }`;

  return (
    <div className="flex min-h-screen flex-col">
      <header
        className={`sticky top-0 z-50 border-b backdrop-blur-xl backdrop-saturate-150 transition-shadow duration-500 ${
          scrolled
            ? 'border-neutral-200/80 bg-white/90 shadow-[0_8px_30px_-12px_rgba(109,40,217,0.25)] dark:border-neutral-800 dark:bg-neutral-950/90'
            : 'border-neutral-200/60 bg-white/80 dark:border-neutral-800/70 dark:bg-neutral-950/80'
        }`}
      >
        {/* Gradient hairline */}
        <div className="h-0.5 bg-gradient-to-r from-pink-500 via-fuchsia-500 to-violet-600" aria-hidden="true" />
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-3">
          <Link to="/" className="group flex shrink-0 items-center gap-2.5" aria-label={`${SITE.name} home`}>
            <Logo />
            <span className="leading-none">
              <span className="block text-lg font-extrabold tracking-tight">
                Mika{' '}
                <span className="bg-gradient-to-r from-pink-600 to-violet-600 bg-clip-text text-transparent">Tools</span>
              </span>
              <span className="mt-0.5 hidden text-[11px] font-medium tracking-wide opacity-55 xl:block">
                {TOOLS.length} free tools · private by design
              </span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav className="ml-3 hidden items-center gap-1 lg:flex" aria-label="Primary">
            <NavLink to="/" end className={({ isActive }) => navLinkClass(isActive)}>
              <span className="inline-flex items-center gap-1.5"><Home className="h-4 w-4" /> Home</span>
            </NavLink>

            {/* Categories mega-menu */}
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
                  <Grid2x2 className="h-4 w-4" /> Categories
                  <ChevronDown className={`h-4 w-4 transition-transform ${megaOpen ? 'rotate-180' : ''}`} />
                </span>
              </button>

              {megaOpen && (
                <div
                  id="categories-mega-menu"
                  role="menu"
                  aria-label="All tool categories"
                  className="mega-panel absolute left-1/2 top-full z-50 mt-3 w-[min(56rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-2xl shadow-violet-900/10 dark:border-neutral-800 dark:bg-neutral-900"
                >
                  <div className="grid max-h-[calc(100vh-7rem)] grid-cols-2 gap-1 overflow-y-auto p-3 xl:grid-cols-3">
                    {CATEGORIES.map((c) => {
                      const Icon = c.icon;
                      const count = toolsByCategory(c.id).length;
                      const active = activeCategoryId === c.id;
                      return (
                        <div
                          key={c.id}
                          className={`rounded-2xl p-3 transition hover:bg-neutral-100/80 dark:hover:bg-neutral-800/70 ${active ? 'bg-violet-500/10 ring-1 ring-violet-500/30' : ''}`}
                        >
                          <Link
                            to={`/category/${c.slug}`}
                            role="menuitem"
                            aria-label={`${c.name}, ${count} tools`}
                            aria-current={active ? 'page' : undefined}
                            className="group flex items-center gap-3"
                          >
                            <span
                              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl transition group-hover:scale-105"
                              style={{ background: `${c.accent}20`, color: c.accent }}
                            >
                              <Icon className="h-5 w-5" />
                            </span>
                            <span className="min-w-0">
                              <span className="flex items-center gap-2 font-bold leading-tight">
                                <span className="truncate">{c.name}</span>
                                <span className="shrink-0 rounded-full bg-neutral-500/10 px-2 py-0.5 text-[11px] font-bold opacity-70">{count}</span>
                              </span>
                              <span className="mt-0.5 line-clamp-1 block text-xs opacity-60">{c.description}</span>
                            </span>
                          </Link>
                          <div className="mt-2 flex flex-wrap gap-1 pl-[3.25rem]">
                            {topTools(c.id).map((t) => (
                              <Link
                                key={t.slug}
                                to={`/tools/${t.slug}`}
                                role="menuitem"
                                className="rounded-full border border-neutral-200 px-2 py-0.5 text-[11px] font-medium opacity-75 transition hover:border-violet-400 hover:text-violet-700 hover:opacity-100 dark:border-neutral-700 dark:hover:text-violet-300"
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
                      role="menuitem"
                      className="group flex flex-col justify-center rounded-2xl bg-gradient-to-br from-pink-600 to-violet-600 p-4 text-white transition hover:brightness-110"
                    >
                      <span className="text-2xl font-extrabold">{TOOLS.length} tools</span>
                      <span className="mt-1 text-sm opacity-90">Browse every category, all free and private.</span>
                      <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold">
                        View all <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-neutral-200 bg-neutral-50 px-5 py-3 text-xs font-medium dark:border-neutral-800 dark:bg-neutral-950/60">
                    <span className="inline-flex items-center gap-1.5 opacity-75">
                      <ShieldCheck className="h-4 w-4 text-emerald-500" /> 100% browser-based — no uploads, no sign-up
                    </span>
                    <span className="hidden opacity-55 sm:inline">Press Ctrl K to search everything</span>
                  </div>
                </div>
              )}
            </div>

            <Link to="/#browse" className={navLinkClass(false)}>All Tools</Link>
            <Link to="/#featured" className={navLinkClass(false)}>
              <span className="inline-flex items-center gap-1.5"><Star className="h-4 w-4 text-amber-500" /> Featured</span>
            </Link>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <a
              href="https://buymeacoffee.com/mika_ai"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Buy me a coffee (opens in a new tab)"
              className="hidden shrink-0 items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-2 text-sm font-bold text-amber-950 shadow-sm transition hover:bg-amber-300 xl:inline-flex"
            >
              <Coffee className="h-4 w-4" /> Buy me a coffee
            </a>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-full border border-neutral-300 bg-white/70 px-3.5 py-2 text-sm font-medium opacity-90 shadow-sm transition hover:border-violet-400 hover:text-violet-700 dark:border-neutral-700 dark:bg-neutral-900/70 dark:hover:text-violet-300"
              aria-label="Search tools"
            >
              <Search className="h-4 w-4" />
              <span className="hidden md:inline">Search {TOOLS.length} tools</span>
              <kbd className="hidden rounded-md border border-neutral-300 bg-neutral-100 px-1.5 py-0.5 text-[11px] font-semibold opacity-70 md:inline dark:border-neutral-700 dark:bg-neutral-800">Ctrl K</kbd>
            </button>
            <button
              type="button"
              onClick={toggle}
              aria-label="Toggle theme"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-neutral-300 bg-white/70 shadow-sm transition hover:border-violet-400 hover:text-violet-700 dark:border-neutral-700 dark:bg-neutral-900/70 dark:hover:text-violet-300"
            >
              {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-neutral-300 bg-white/70 shadow-sm dark:border-neutral-700 dark:bg-neutral-900/70 lg:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {menuOpen && (
          <div id="mobile-menu" className="mega-menu max-h-[calc(100vh-4.5rem)] overflow-y-auto border-t border-neutral-200 bg-white/95 px-4 py-4 dark:border-neutral-800 dark:bg-neutral-950/95 lg:hidden">
            <div className="mb-3 grid grid-cols-3 gap-2">
              <NavLink to="/" end onClick={() => setMenuOpen(false)} className="rounded-xl bg-violet-500/10 px-3 py-2.5 text-center text-sm font-bold text-violet-700 dark:text-violet-300">Home</NavLink>
              <Link to="/#browse" onClick={() => setMenuOpen(false)} className="rounded-xl bg-violet-500/10 px-3 py-2.5 text-center text-sm font-bold text-violet-700 dark:text-violet-300">All Tools</Link>
              <Link to="/#featured" onClick={() => setMenuOpen(false)} className="rounded-xl bg-violet-500/10 px-3 py-2.5 text-center text-sm font-bold text-violet-700 dark:text-violet-300">Featured</Link>
            </div>
            <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wider opacity-50">Categories · {TOOLS.length} tools</p>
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
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold transition hover:bg-violet-500/10 ${active ? 'bg-violet-500/10 text-violet-700 dark:text-violet-300' : ''}`}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: `${c.accent}20`, color: c.accent }}>
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <span className="min-w-0 flex-1 truncate">{c.name}</span>
                    <span className="rounded-full bg-neutral-500/10 px-2 py-0.5 text-[11px] font-bold opacity-70">{toolsByCategory(c.id).length}</span>
                    <ChevronRight className="h-4 w-4 opacity-40" />
                  </NavLink>
                );
              })}
            </nav>
            <p className="mt-4 flex items-center gap-1.5 px-1 text-xs opacity-60">
              <ShieldCheck className="h-4 w-4 text-emerald-500" /> Every tool runs in your browser — files never leave your device.
            </p>
            <a
              href="https://buymeacoffee.com/mika_ai"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex items-center justify-center gap-2 rounded-full bg-amber-400 px-4 py-3 text-sm font-bold text-amber-950 shadow-sm transition hover:bg-amber-300"
            >
              <Coffee className="h-4 w-4" /> Buy me a coffee
            </a>
          </div>
        )}
      </header>

      <main key={location.pathname} className="page-enter mx-auto w-full max-w-7xl flex-1 px-4 py-8">{children}</main>

      <footer className="relative overflow-hidden border-t border-neutral-200/80 bg-white/60 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/40">
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[42rem] max-w-full -translate-x-1/2 rounded-full bg-violet-400/10 blur-3xl dark:bg-violet-500/10" />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <div className="flex items-center gap-2.5 font-extrabold">
              <Logo size={30} />
              <span>Mika <span className="bg-gradient-to-r from-pink-600 to-violet-600 bg-clip-text text-transparent">Tools</span></span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed opacity-65">{SITE.description}</p>
            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" /> {TOOLS.length} tools · 100% private
            </p>
            <p className="mt-4 space-y-1 text-sm">
              <a className="block opacity-75 transition hover:text-violet-600 hover:opacity-100 dark:hover:text-violet-300" href="mailto:admin@mika-ai.xyz">
                admin@mika-ai.xyz
              </a>
              <a
                className="block opacity-75 transition hover:text-violet-600 hover:opacity-100 dark:hover:text-violet-300"
                href="https://wa.me/8801729728454"
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp: +880 1729-728454
              </a>
              <a
                className="block opacity-75 transition hover:text-violet-600 hover:opacity-100 dark:hover:text-violet-300"
                href="https://x.com/kazi_abir_labs"
                target="_blank"
                rel="noopener noreferrer"
              >
                X: @kazi_abir_labs
              </a>
            </p>
          </div>
          {[CATEGORIES.slice(0, 6), CATEGORIES.slice(6)].map((group, gi) => (
            <div key={gi}>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider opacity-55">{gi === 0 ? 'Categories' : 'More categories'}</h3>
              <ul className="space-y-2 text-sm">
                {group.map((c) => (
                  <li key={c.id}>
                    <Link className="inline-flex items-center gap-2 opacity-75 transition hover:text-violet-600 hover:opacity-100 dark:hover:text-violet-300" to={`/category/${c.slug}`}>
                      <span className="h-2 w-2 rounded-full" style={{ background: c.accent }} aria-hidden="true" />
                      {c.name}
                      <span className="text-xs opacity-50">{toolsByCategory(c.id).length}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider opacity-55">Privacy promise</h3>
            <p className="text-sm leading-relaxed opacity-65">
              Every tool runs 100% in your browser. Files and text are never uploaded,
              there are no accounts and no tracking of your content. We only count
              anonymous visits (GoatCounter, no cookies) to see which tools help most.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => setSearchOpen(true)} className="btn-secondary !px-4 !py-2 text-xs">
                <Search className="h-3.5 w-3.5" /> Search all {TOOLS.length} tools
              </button>
              <a
                href="https://buymeacoffee.com/mika_ai"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-amber-950 shadow-sm transition hover:bg-amber-300"
              >
                <Coffee className="h-3.5 w-3.5" /> Buy me a coffee
              </a>
            </div>
          </div>
        </div>
        <div className="border-t border-neutral-200 px-4 py-4 text-center text-xs dark:border-neutral-800">
          <nav aria-label="Site pages" className="mb-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 font-semibold">
            <Link className="opacity-75 transition hover:text-violet-600 hover:opacity-100 dark:hover:text-violet-300" to="/about">About</Link>
            <Link className="opacity-75 transition hover:text-violet-600 hover:opacity-100 dark:hover:text-violet-300" to="/contact">Contact</Link>
            <Link className="opacity-75 transition hover:text-violet-600 hover:opacity-100 dark:hover:text-violet-300" to="/privacy">Privacy Policy</Link>
            <Link className="opacity-75 transition hover:text-violet-600 hover:opacity-100 dark:hover:text-violet-300" to="/terms">Terms of Use</Link>
          </nav>
          <p className="opacity-55">{SITE.name} — {TOOLS.length} free tools, private by design.</p>
        </div>
      </footer>

      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
