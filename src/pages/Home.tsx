import { type CSSProperties, type FocusEvent, type KeyboardEvent as ReactKeyboardEvent, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight, Ban, Check, ChevronDown, ChevronRight, Clock, Download, FileUp, Grid2x2,
  Search, ShieldCheck, Sparkles, Star, UserX, WifiOff, X, Zap,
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

function getTopTools(catTools: Tool[]): Tool[] {
  const featured = catTools.filter((t) => t.featured);
  const rest = catTools.filter((t) => !t.featured);
  return [...featured, ...rest].slice(0, 3);
}

const WHY_FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Nothing to upload',
    body: "Your files are processed by your own device's CPU. There is no server to breach, leak, or log them.",
  },
  {
    icon: UserX,
    title: 'No accounts, ever',
    body: 'Open a tool and use it. No sign-up, no email, no password — nothing to remember or reset.',
  },
  {
    icon: Ban,
    title: 'No ads, no upsells',
    body: `Every one of the ${TOOLS.length} tools is fully free. No premium tier, no watermarks, no feature locks.`,
  },
  {
    icon: WifiOff,
    title: 'Works offline',
    body: 'After the first load, Mika Tools keeps working without a connection — install it like an app.',
  },
];

const COMPARISON_ROWS = [
  {
    typical: 'Files uploaded to a server',
    mika: 'Runs 100% on your device',
  },
  {
    typical: 'Account needed for full features',
    mika: 'No account, ever',
  },
  {
    typical: 'Ads, pop-ups and upsells',
    mika: 'No ads, no premium tier',
  },
  {
    typical: 'File-size limits and queues',
    mika: 'No queues — your device sets the limit',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    number: '1',
    icon: Search,
    title: 'Pick a tool',
    body: `Search ${TOOLS.length} tools or browse ${CATEGORIES.length} categories — PDF, image, text, calculators and more.`,
  },
  {
    number: '2',
    icon: FileUp,
    title: 'Add your file or text',
    body: 'Drop it in. It stays on your device the whole time — nothing is uploaded.',
  },
  {
    number: '3',
    icon: Download,
    title: 'Download the result',
    body: 'Save the finished file instantly. No watermark, no sign-up wall, no waiting room.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Is Mika Tools really free?',
    a: `Yes. All ${TOOLS.length} tools are completely free — there is no premium tier, no watermark, and no feature lock. If Mika Tools saves you time, you can optionally support it with a coffee from the footer.`,
  },
  {
    q: 'Are my files uploaded to a server?',
    a: "No. Every tool runs 100% in your browser using your device's own processing power. Your files and text never leave your device — you can verify this in your browser's developer tools Network tab while using any tool.",
  },
  {
    q: 'Do I need an account?',
    a: 'No. There are no accounts, no sign-up, and no email required. Open a tool and start using it immediately. Favorites and recently used tools are stored only in your own browser.',
  },
  {
    q: 'Does it work offline?',
    a: 'Yes. After your first visit, Mika Tools works without an internet connection and can be installed like an app from your browser menu. Tools you have opened stay available offline.',
  },
  {
    q: 'Are there file-size limits?',
    a: "There is no artificial limit and no queue. Because processing happens on your device, very large files depend on your device's memory — a modern laptop handles large PDFs and images comfortably.",
  },
  {
    q: 'Which devices and browsers are supported?',
    a: 'Any modern browser — Chrome, Edge, Firefox, or Safari — on phone, tablet, or desktop. No installation is required, though you can add Mika Tools to your home screen.',
  },
];

function SectionHeading({ title, sub, href, hrefLabel }: { title: string; sub?: string; href?: string; hrefLabel?: string }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
        {sub && <p className="text-muted-2 mt-1 text-sm">{sub}</p>}
      </div>
      {href && (
        <Link to={href} className="inline-flex items-center gap-1 text-sm font-bold text-violet-700 hover:underline dark:text-violet-400">
          {hrefLabel ?? 'View all'} <ArrowRight aria-hidden="true" className="h-4 w-4" />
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

  const browseDefault = useMemo(
    () => [...TOOLS].sort((a, b) => a.name.localeCompare(b.name)).slice(0, 48),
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

  const handleSearchKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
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
              type="text"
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
            {!query && (
              <kbd className="text-muted-2 pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-md border border-neutral-300 bg-neutral-100 px-1.5 py-0.5 text-xs font-semibold sm:inline-block dark:border-white/15 dark:bg-white/5">
                Ctrl K
              </kbd>
            )}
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
              const catTools = toolsByCategory(c.id);
              const count = catTools.length;
              const topTools = getTopTools(catTools);
              const accentStyle = {
                '--accent-text': c.accentText,
                '--accent-text-dark': c.accentTextDark,
              } as CSSProperties;
              return (
                <div
                  key={c.id}
                  className="group relative flex flex-col rounded-2xl border border-neutral-200 bg-white p-5 shadow-[0_1px_2px_rgb(16_24_40/0.04)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md dark:border-white/10 dark:bg-[#13131b] dark:hover:border-violet-400/40"
                >
                  <span
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl"
                    style={{ background: `${c.accent}1f` }}
                  >
                    <Icon aria-hidden="true" className="accent-text h-5 w-5" style={accentStyle} />
                  </span>
                  <div className="mt-4 flex items-center gap-2">
                    <h3 className="min-w-0 font-bold tracking-tight">
                      <Link
                        to={`/category/${c.slug}`}
                        aria-label={`${c.name}, ${count} tools`}
                        className="rounded-sm hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:hover:text-violet-300"
                      >
                        {c.name}
                      </Link>
                    </h3>
                    <span className="shrink-0 rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-bold tabular-nums text-neutral-600 dark:bg-white/10 dark:text-neutral-300">
                      {count}
                    </span>
                  </div>
                  <p className="text-muted-2 mt-1.5 line-clamp-2 text-sm leading-relaxed">{c.description}</p>
                  <div className="mt-3 hidden flex-col gap-1 sm:flex">
                    {topTools.map((tool) => (
                      <Link
                        key={tool.slug}
                        to={`/tools/${tool.slug}`}
                        className="flex items-center justify-between gap-2 rounded-md py-0.5 text-sm font-medium text-neutral-700 transition-colors hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-neutral-300 dark:hover:text-violet-300"
                      >
                        <span className="min-w-0 truncate">{tool.name}</span>
                        <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-neutral-400" />
                      </Link>
                    ))}
                  </div>
                  <div className="mt-auto pt-4">
                    <Link
                      to={`/category/${c.slug}`}
                      className="accent-text inline-flex items-center gap-1 rounded-sm text-sm font-bold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                      style={accentStyle}
                    >
                      View all {count} tools
                      <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
            {/* 12th tile: everything */}
            <button
              type="button"
              onClick={() => document.getElementById('browse')?.scrollIntoView({ behavior: 'smooth' })}
              className="group flex flex-col rounded-2xl bg-neutral-900 p-5 text-left text-white shadow-[0_1px_2px_rgb(16_24_40/0.04)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:bg-white dark:text-neutral-900 dark:focus-visible:ring-offset-[#0a0a10]"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 dark:bg-neutral-900/10">
                <Grid2x2 aria-hidden="true" className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-bold tracking-tight">All {TOOLS.length} tools</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-300 dark:text-neutral-600">
                Filter, search and jump into any tool in seconds.
              </p>
              <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-bold">
                Start browsing
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </button>
          </div>
        </section>
      )}

      {/* Why Mika */}
      {!filtering && (
        <section id="why" className="mt-20 scroll-mt-24">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-violet-700 dark:text-violet-400">
            Why Mika Tools
          </p>
          <h2 className="mt-2 text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
            Private by architecture, not by promise.
          </h2>
          <p className="text-muted-2 mt-3 max-w-2xl leading-relaxed">
            Most online tools upload your files to a server. Mika Tools runs entirely on your device — the same code that powers the tool never sends your data anywhere.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-white/10 dark:bg-[#13131b]"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-violet-50 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300">
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <h3 className="mt-3 font-bold tracking-tight">{item.title}</h3>
                  <p className="text-muted-2 mt-1 text-sm leading-relaxed">{item.body}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-white/10 dark:bg-[#13131b]">
            <div className="grid grid-cols-2">
              <div className="bg-neutral-100 px-3.5 py-3 text-[13px] font-bold sm:px-5 sm:text-sm dark:bg-white/5">
                Typical online tools
              </div>
              <div className="bg-violet-700 px-3.5 py-3 text-[13px] font-bold text-white sm:px-5 sm:text-sm">
                Mika Tools
              </div>
            </div>
            {COMPARISON_ROWS.map((row) => (
              <div
                key={row.typical}
                className="grid grid-cols-2 border-t border-neutral-200 dark:border-white/10"
              >
                <div className="text-muted-2 flex items-start gap-2 px-3.5 py-3.5 text-[13px] sm:items-center sm:px-5 sm:text-sm">
                  <X aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-red-500 sm:mt-0" />
                  <span>{row.typical}</span>
                </div>
                <div className="flex items-start gap-2 px-3.5 py-3.5 text-[13px] font-medium sm:items-center sm:px-5 sm:text-sm">
                  <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 sm:mt-0 dark:text-emerald-400" />
                  <span>{row.mika}</span>
                </div>
              </div>
            ))}
          </div>

          <p className="text-muted-2 mt-4 text-xs leading-relaxed">
            We count anonymous page visits with GoatCounter (no cookies) to see which tools help most. Your files and text are never sent anywhere.
          </p>
        </section>
      )}

      {/* How it works */}
      {!filtering && (
        <section className="mt-20 scroll-mt-24">
          <h2 className="text-3xl font-extrabold tracking-tight">How it works</h2>
          <p className="text-muted-2 mt-2">From file to finished in under a minute.</p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.number}
                  className="relative rounded-2xl border border-neutral-200 bg-white p-6 dark:border-white/10 dark:bg-[#13131b]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-5 top-4 select-none text-5xl font-extrabold tabular-nums text-violet-100 dark:text-violet-400/15"
                  >
                    {step.number}
                  </span>
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-violet-50 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300">
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <h3 className="mt-3 font-bold tracking-tight">{step.title}</h3>
                  <p className="text-muted-2 mt-1 text-sm leading-relaxed">{step.body}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Browse / filter */}
      <section id="browse" className="mt-20 scroll-mt-24">
        <SectionHeading
          title={`Browse all ${TOOLS.length} tools`}
          sub="Filter by category or search above — every tool opens instantly, free and private."
        />
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          <button
            type="button"
            aria-pressed={activeCat === 'all'}
            onClick={() => setActiveCat('all')}
            className={`chip min-h-[40px] items-center ${activeCat === 'all' ? 'chip-active' : ''}`}
          >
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
                className={`chip min-h-[40px] items-center ${activeCat === c.id ? 'chip-active' : ''}`}
              >
                <Icon aria-hidden="true" className="h-4 w-4" /> {c.name}
                <span className="text-xs tabular-nums opacity-70">{toolsByCategory(c.id).length}</span>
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
                  <Star aria-hidden="true" className="h-5 w-5 fill-amber-400 text-amber-400" /> Favorites
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {favTools.map((t) => t && <ToolCard key={t.slug} tool={t} />)}
                </div>
              </section>
            )}
            {recentTools.length > 0 && (
              <section className="mb-12">
                <h2 className="mb-4 flex items-center gap-2 text-xl font-extrabold tracking-tight">
                  <Clock aria-hidden="true" className="h-5 w-5 text-neutral-400" /> Recently used
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {recentTools.map((t) => t && <ToolCard key={t.slug} tool={t} />)}
                </div>
              </section>
            )}

            <div>
              <h3 className="mb-4 text-lg font-extrabold tracking-tight">All tools A–Z</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {browseDefault.map((t) => <ToolCard key={t.slug} tool={t} />)}
              </div>
              {TOOLS.length > 48 && (
                <p className="text-muted-2 mt-6 text-center text-sm">
                  Showing the first 48 alphabetically — search or filter to find the rest.
                </p>
              )}
            </div>
          </>
        )}
      </section>

      {/* FAQ */}
      {!filtering && (
        <section id="faq" className="mt-20 max-w-3xl scroll-mt-24">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-violet-700 dark:text-violet-400">
            FAQ
          </p>
          <h2 className="mb-6 mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Frequently asked questions
          </h2>
          <div>
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.q}
                className="group mb-3 rounded-2xl border border-neutral-200 bg-white px-5 py-4 dark:border-white/10 dark:bg-[#13131b]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold [&::-webkit-details-marker]:hidden">
                  <span>{item.q}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-neutral-400 transition-transform duration-200 group-open:rotate-180"
                  />
                </summary>
                <p className="text-muted-2 mt-2 text-sm leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* CTA band */}
      {!filtering && (
        <section className="relative mt-16 overflow-hidden rounded-[2rem] bg-neutral-900 px-6 py-12 text-center text-white sm:px-12 dark:bg-white dark:text-neutral-900">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full border border-white/10 dark:border-neutral-900/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -right-20 h-72 w-72 rounded-full border border-white/10 dark:border-neutral-900/10"
          />
          <div className="relative z-10">
            <h2 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
              Your next file never has to leave your device.
            </h2>
            <p className="mt-3 text-neutral-300 dark:text-neutral-600">
              {TOOLS.length} tools. Zero uploads. Zero sign-ups.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }))}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-neutral-900 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900 dark:bg-neutral-900 dark:text-white dark:focus-visible:ring-offset-white"
              >
                <Search aria-hidden="true" className="h-4 w-4" />
                Search {TOOLS.length} tools
              </button>
              <a
                href="#categories"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3 font-bold transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900 dark:border-neutral-900/25 dark:hover:bg-neutral-900/5 dark:focus-visible:ring-offset-white"
              >
                Browse categories
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
