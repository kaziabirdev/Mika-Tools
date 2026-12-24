import { type CSSProperties, type FocusEvent, type KeyboardEvent, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight, Clock, Grid2x2, Search, ShieldCheck, Sparkles, Star, WifiOff, Zap,
} from 'lucide-react';
import { SITE } from '../config/site';
import { CATEGORIES, categoryById } from '../registry/categories';
import { searchTools, type Tool, toolBySlug, toolsByCategory, TOOLS } from '../registry/tools';
import { useFavorites, useRecentTools } from '../hooks/useLocalStorage';
import ToolCard from '../components/ToolCard';

const POPULAR_CHIPS = [
  { to: '/tools/pdf-merger', label: 'PDF Merger' },
  { to: '/tools/image-compressor', label: 'Image Compressor' },
  { to: '/tools/qr-generator', label: 'QR Code Generator' },
  { to: '/tools/json-formatter', label: 'JSON Formatter' },
  { to: '/tools/word-counter', label: 'Word Counter' },
  { to: '/tools/age-calculator', label: 'Age Calculator' },
];

const POPULAR_SLUGS = [
  'pdf-merger',
  'image-compressor',
  'qr-generator',
  'json-formatter',
  'word-counter',
  'case-converter',
  'age-calculator',
  'bmi-calculator',
  'base64-url-tool',
  'image-resizer-cropper',
  'pdf-splitter',
  'password-strength-checker',
];

function SectionHeading({ title, sub, href, hrefLabel }: { title: string; sub?: string; href?: string; hrefLabel?: string }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">{title}</h2>
        {sub && <p className="mt-1 text-sm opacity-60">{sub}</p>}
      </div>
      {href && (
        <Link to={href} className="inline-flex items-center gap-1 text-sm font-bold text-violet-600 hover:underline dark:text-violet-400">
          {hrefLabel ?? 'View all'} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  // ?q= pre-fills search (target of the WebSite SearchAction structured data).
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [activeCat, setActiveCat] = useState<string>('all');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const { favorites } = useFavorites();
  const { recent } = useRecentTools();

  const searchResults = useMemo(() => searchTools(query), [query]);
  const dropdownResults = useMemo(() => searchResults.slice(0, 8), [searchResults]);

  const visibleAll = useMemo(
    () => (activeCat === 'all' ? searchResults : searchResults.filter((t) => t.categoryId === activeCat)),
    [searchResults, activeCat],
  );

  const popularTools = useMemo(
    () => POPULAR_SLUGS.map(toolBySlug).filter((t): t is Tool => Boolean(t)),
    [],
  );

  const favTools = favorites.map(toolBySlug).filter(Boolean);
  const recentTools = recent.map(toolBySlug).filter(Boolean);
  const hasQuery = query.trim() !== '';
  const filtering = hasQuery || activeCat !== 'all';
  const showDropdown = hasQuery && dropdownOpen;
  const safeActiveIndex = dropdownResults.length > 0 ? Math.min(activeIndex, dropdownResults.length - 1) : -1;
  const activeResult = showDropdown && safeActiveIndex >= 0 ? dropdownResults[safeActiveIndex] : undefined;
  // Cap rendered cards; search narrows further. Keeps DOM light at 600 tools.
  const visible = visibleAll.slice(0, 48);

  const stats = [
    { value: String(TOOLS.length), label: 'Free tools' },
    { value: String(CATEGORIES.length), label: 'Categories' },
    { value: '100%', label: 'Runs in your browser' },
    { value: '$0', label: 'No account · No ads' },
  ];

  const handleSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!hasQuery) return;
      if (!dropdownOpen) {
        setDropdownOpen(true);
        setActiveIndex(0);
      } else if (dropdownResults.length > 0) {
        setActiveIndex((prev) => (prev + 1) % dropdownResults.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!hasQuery) return;
      if (!dropdownOpen) {
        setDropdownOpen(true);
        setActiveIndex(Math.max(dropdownResults.length - 1, 0));
      } else if (dropdownResults.length > 0) {
        setActiveIndex((prev) => (prev - 1 + dropdownResults.length) % dropdownResults.length);
      }
    } else if (e.key === 'Enter') {
      if (hasQuery && dropdownResults.length > 0) {
        e.preventDefault();
        const target = dropdownResults[safeActiveIndex >= 0 ? safeActiveIndex : 0];
        if (target) {
          setDropdownOpen(false);
          navigate(`/tools/${target.slug}`);
        }
      }
    } else if (e.key === 'Escape') {
      if (dropdownOpen) {
        e.preventDefault();
        setDropdownOpen(false);
      }
    }
  };

  const handleSearchBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setDropdownOpen(false);
    }
  };

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-3xl pt-10 pb-8 text-center sm:pt-16 sm:pb-12">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700 dark:border-violet-400/25 dark:bg-violet-400/10 dark:text-violet-300">
          <Sparkles aria-hidden="true" className="h-3.5 w-3.5" /> {TOOLS.length} free tools · No sign-up · No uploads
        </span>
        <h1 className="mt-6 text-balance text-4xl font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-6xl">
          All your everyday tools,{' '}
          <span className="text-violet-700 dark:text-violet-400">private by design.</span>
        </h1>
        <p className="text-muted-2 mx-auto mt-5 max-w-xl text-base leading-relaxed sm:text-lg">{SITE.description}</p>

        <div className="relative mx-auto mt-8 max-w-xl text-left" onBlur={handleSearchBlur}>
          <div className="relative">
            <Search aria-hidden="true" className="text-muted-2 pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2" />
            <input
              type="search"
              name="q"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setDropdownOpen(true);
                setActiveIndex(0);
              }}
              onFocus={() => {
                if (hasQuery) setDropdownOpen(true);
              }}
              onKeyDown={handleSearchKeyDown}
              autoComplete="off"
              spellCheck={false}
              placeholder={`Search ${TOOLS.length} tools — try “pdf”, “qr”, “json”…`}
              className="h-14 w-full rounded-2xl border border-neutral-300 bg-white pl-11 pr-16 text-base shadow-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15 dark:border-white/15 dark:bg-[#13131b] dark:focus:border-violet-400"
              aria-label="Search tools"
              role="combobox"
              aria-expanded={showDropdown}
              aria-controls="hero-search-results"
              aria-autocomplete="list"
              aria-activedescendant={activeResult ? `hero-result-${activeResult.slug}` : undefined}
            />
            <kbd className="text-muted-2 pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-md border border-neutral-300 bg-neutral-100 px-1.5 py-0.5 text-xs font-semibold sm:inline-block dark:border-white/15 dark:bg-white/5">
              Ctrl K
            </kbd>
          </div>

          <span className="sr-only" aria-live="polite">
            {filtering ? `${visibleAll.length} ${visibleAll.length === 1 ? 'tool' : 'tools'} found` : ''}
          </span>

          {showDropdown && (
            <div className="absolute z-40 mt-2 w-full overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl dark:border-white/10 dark:bg-[#17171f]">
              <ul id="hero-search-results" role="listbox" className="max-h-[22rem] overflow-y-auto p-1.5">
                {dropdownResults.length === 0 ? (
                  <li className="text-muted-2 px-3 py-4 text-center text-sm">
                    No tools match “{query.trim()}”.
                  </li>
                ) : (
                  dropdownResults.map((t, i) => {
                    const cat = categoryById(t.categoryId);
                    const Icon = t.iconComponent;
                    const isActive = i === safeActiveIndex;
                    const accentStyle = cat
                      ? ({
                          '--accent-text': cat.accentText,
                          '--accent-text-dark': cat.accentTextDark,
                        } as CSSProperties)
                      : undefined;
                    return (
                      <li
                        key={t.slug}
                        id={`hero-result-${t.slug}`}
                        role="option"
                        aria-selected={isActive}
                      >
                        <Link
                          to={`/tools/${t.slug}`}
                          onClick={() => setDropdownOpen(false)}
                          onMouseEnter={() => setActiveIndex(i)}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                            isActive
                              ? 'bg-violet-50 dark:bg-violet-400/10'
                              : 'hover:bg-neutral-50 dark:hover:bg-white/5'
                          }`}
                        >
                          <span
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg"
                            style={cat ? { background: `${cat.accent}1a` } : undefined}
                          >
                            <Icon aria-hidden="true" className="accent-text h-4.5 w-4.5" style={accentStyle} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="truncate text-sm font-semibold">{t.name}</span>
                              {cat && (
                                <span className="text-muted-2 shrink-0 text-xs">{cat.name}</span>
                              )}
                            </span>
                            <span className="text-muted-2 mt-0.5 line-clamp-1 block text-xs">
                              {t.shortDescription}
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })
                )}
              </ul>
              {dropdownResults.length > 0 && (
                <div className="text-muted-2 border-t border-neutral-200 px-3 py-2 text-xs dark:border-white/10">
                  {visibleAll.length} {visibleAll.length === 1 ? 'tool matches' : 'tools match'} — press Enter for top result
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
          <span className="text-muted-2">Popular:</span>
          {POPULAR_CHIPS.map((p) => (
            <Link
              key={p.to}
              to={p.to}
              className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-sm font-medium transition-colors hover:border-violet-400 hover:text-violet-700 dark:border-white/10 dark:bg-[#13131b] dark:hover:border-violet-400/60 dark:hover:text-violet-300"
            >
              {p.label}
            </Link>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-neutral-700 dark:text-neutral-300">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> Files never leave your device
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Zap aria-hidden="true" className="h-4 w-4 text-amber-500" /> Instant — no queues or limits
          </span>
          <span className="inline-flex items-center gap-1.5">
            <WifiOff aria-hidden="true" className="h-4 w-4 text-sky-600 dark:text-sky-400" /> Works offline after first load
          </span>
        </div>
      </section>

      {/* Stats strip */}
      <section aria-label="Mika Tools at a glance" className="border-y border-neutral-200 dark:border-white/10">
        <dl className="grid grid-cols-2 md:grid-cols-4 md:divide-x md:divide-neutral-200 dark:md:divide-white/10">
          {stats.map((s, idx) => (
            <div
              key={s.label}
              className={`px-4 py-5 text-center ${
                idx === 0
                  ? 'border-b border-r border-neutral-200 md:border-b-0 md:border-r-0 dark:border-white/10'
                  : idx === 1
                    ? 'border-b border-neutral-200 md:border-b-0 dark:border-white/10'
                    : idx === 2
                      ? 'border-r border-neutral-200 md:border-r-0 dark:border-white/10'
                      : ''
              }`}
            >
              <dd className="text-2xl font-extrabold tracking-tight tabular-nums">{s.value}</dd>
              <dt className="text-muted-2 mt-1 text-xs font-semibold uppercase tracking-wide">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* Popular tools */}
      {!filtering && (
        <section id="popular" className="mt-14 scroll-mt-24">
          <SectionHeading title="Popular tools" sub="The essentials people open every day — free, instant, private." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {popularTools.map((t) => <ToolCard key={t.slug} tool={t} />)}
          </div>
        </section>
      )}

      {/* Category cards */}
      {!filtering && (
        <section id="categories" className="mt-14 scroll-mt-24" aria-label="Tool categories">
          <SectionHeading title="Browse by category" sub={`${CATEGORIES.length} categories, ${TOOLS.length} tools — pick one and start instantly.`} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {CATEGORIES.map((c) => {
              const Icon = c.icon;
              const count = toolsByCategory(c.id).length;
              return (
                <Link
                  key={c.id}
                  to={`/category/${c.slug}`}
                  aria-label={`${c.name}, ${count} tools`}
                  className="group relative block overflow-hidden rounded-3xl border border-neutral-200/90 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-violet-700"
                >
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 opacity-80" style={{ background: `linear-gradient(90deg, ${c.accent}, transparent)` }} />
                  <span
                    className="mb-4 grid h-12 w-12 place-items-center rounded-2xl"
                    style={{ background: `${c.accent}1f`, color: c.accent }}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="flex items-center gap-2 font-extrabold tracking-tight">
                    {c.name}
                    <span className="rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: `${c.accent}1f`, color: c.accent }}>{count}</span>
                  </h3>
                  <p className="mt-1.5 line-clamp-2 min-h-10 text-sm leading-relaxed opacity-65">{c.description}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold" style={{ color: c.accent }}>
                    Explore <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
            {/* 12th tile: everything */}
            <button
              type="button"
              onClick={() => document.getElementById('browse')?.scrollIntoView({ behavior: 'smooth' })}
              className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-pink-600 via-fuchsia-600 to-violet-700 p-5 text-left text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-white/20">
                <Grid2x2 className="h-6 w-6" />
              </span>
              <h3 className="font-extrabold tracking-tight">All {TOOLS.length} tools</h3>
              <p className="mt-1.5 min-h-10 text-sm leading-relaxed opacity-90">Filter, search and jump into any tool in seconds.</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold">
                Start browsing <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </span>
            </button>
          </div>
        </section>
      )}

      {/* Browse / filter */}
      <section id="browse" className="mt-14 scroll-mt-24">
        <SectionHeading title="All tools" sub="Filter by category or search above — every tool opens instantly." />
        <div className="mb-8 flex flex-wrap gap-2" aria-label="Filter by category">
          <button type="button" aria-pressed={activeCat === 'all'} onClick={() => setActiveCat('all')} className={`chip ${activeCat === 'all' ? 'chip-active' : ''}`}>
            All tools
          </button>
          {CATEGORIES.map((c) => {
            const Icon = c.icon;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={activeCat === c.id}
                onClick={() => setActiveCat(c.id)}
                className={`chip ${activeCat === c.id ? 'chip-active' : ''}`}
              >
                <Icon className="h-4 w-4" /> {c.name}
                <span className="text-xs opacity-60">{toolsByCategory(c.id).length}</span>
              </button>
            );
          })}
        </div>

        {filtering ? (
          <section aria-live="polite">
            <h2 className="mb-4 text-lg font-bold">
              {visibleAll.length} {visibleAll.length === 1 ? 'tool' : 'tools'} found{visibleAll.length > visible.length ? ` — showing first ${visible.length}, refine your search` : ''}
            </h2>
            {visible.length === 0 ? (
              <div className="panel py-12 text-center">
                <p className="font-semibold">No tools match your search.</p>
                <button type="button" className="btn-secondary mt-4" onClick={() => { setQuery(''); setActiveCat('all'); }}>Clear search</button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {visible.map((t) => <ToolCard key={t.slug} tool={t} />)}
              </div>
            )}
          </section>
        ) : (
          <>
            {favTools.length > 0 && (
              <section id="favorites" className="mb-12 scroll-mt-24">
                <h2 className="mb-4 flex items-center gap-2 text-xl font-extrabold tracking-tight">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-400" /> Favorites
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {favTools.map((t) => t && <ToolCard key={t.slug} tool={t} />)}
                </div>
              </section>
            )}
            {recentTools.length > 0 && (
              <section className="mb-12">
                <h2 className="mb-4 flex items-center gap-2 text-xl font-extrabold tracking-tight">
                  <Clock className="h-5 w-5 opacity-60" /> Recently used
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {recentTools.map((t) => t && <ToolCard key={t.slug} tool={t} />)}
                </div>
              </section>
            )}

            {CATEGORIES.map((c) => {
              const Icon = c.icon;
              const tools = toolsByCategory(c.id);
              return (
                <section key={c.id} className="mb-12" aria-label={c.name}>
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight">
                      <span className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: `${c.accent}1f`, color: c.accent }}>
                        <Icon className="h-5 w-5" />
                      </span>
                      {c.name}
                      <span className="text-sm font-semibold opacity-45">{tools.length} tools</span>
                    </h2>
                    <Link to={`/category/${c.slug}`} className="inline-flex items-center gap-1 text-sm font-bold text-violet-600 hover:underline dark:text-violet-400">
                      View all {tools.length} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {/* Cap per-section cards so the homepage stays light at 600 tools. */}
                    {tools.slice(0, 4).map((t) => <ToolCard key={t.slug} tool={t} />)}
                  </div>
                </section>
              );
            })}
          </>
        )}
      </section>
    </div>
  );
}
