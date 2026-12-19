import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight, Clock, Grid2x2, Layers, Search, ShieldCheck, Sparkles, Star, WifiOff, Zap,
} from 'lucide-react';
import { SITE } from '../config/site';
import { CATEGORIES } from '../registry/categories';
import { featuredTools, searchTools, toolBySlug, toolsByCategory, TOOLS } from '../registry/tools';
import { useFavorites, useRecentTools } from '../hooks/useLocalStorage';
import ToolCard from '../components/ToolCard';

const POPULAR = ['PDF', 'QR', 'JSON', 'Image', 'Password', 'Calculator'];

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
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [activeCat, setActiveCat] = useState<string>('all');
  const { favorites } = useFavorites();
  const { recent } = useRecentTools();

  const visibleAll = useMemo(() => {
    const base = searchTools(query);
    return activeCat === 'all' ? base : base.filter((t) => t.categoryId === activeCat);
  }, [query, activeCat]);

  const favTools = favorites.map(toolBySlug).filter(Boolean);
  const recentTools = recent.map(toolBySlug).filter(Boolean);
  const filtering = query.trim() !== '' || activeCat !== 'all';
  // Cap rendered cards; search narrows further. Keeps DOM light at 600 tools.
  const visible = visibleAll.slice(0, 48);
  const featured = featuredTools().slice(0, 12);

  const stats = [
    { icon: Grid2x2, value: String(TOOLS.length), label: 'free tools', color: '#a855f7' },
    { icon: Layers, value: String(CATEGORIES.length), label: 'categories', color: '#0ea5e9' },
    { icon: ShieldCheck, value: '100%', label: 'browser-based', color: '#10b981' },
    { icon: Zap, value: '0', label: 'uploads or sign-ups', color: '#f59e0b' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[2rem] border border-violet-200/60 bg-gradient-to-b from-violet-100/80 via-white to-white px-4 py-12 text-center shadow-sm sm:px-8 sm:py-16 dark:border-violet-500/20 dark:from-violet-950/60 dark:via-neutral-900 dark:to-neutral-900">
        {/* Decorative gradient blobs (CSS only, no assets) */}
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-pink-400/25 blur-3xl dark:bg-pink-500/15" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-16 h-72 w-72 rounded-full bg-violet-400/30 blur-3xl dark:bg-violet-500/20" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-1/2 h-40 w-[36rem] max-w-full -translate-x-1/2 rounded-full bg-sky-300/20 blur-3xl dark:bg-sky-500/10" />

        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-300/60 bg-white/70 px-3.5 py-1.5 text-xs font-bold text-violet-700 shadow-sm dark:border-violet-500/30 dark:bg-neutral-900/70 dark:text-violet-300">
            <Sparkles className="h-3.5 w-3.5" /> {TOOLS.length} free tools • no sign-up • no uploads
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
            All your everyday tools,{' '}
            <span className="bg-gradient-to-r from-pink-600 via-fuchsia-600 to-violet-600 bg-clip-text text-transparent">private by design.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed opacity-70 sm:text-lg">{SITE.description}</p>

          <div className="relative mx-auto mt-8 max-w-xl">
            <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 opacity-45" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${TOOLS.length} tools — try “pdf”, “qr”, “json”…`}
              className="input !rounded-full !border-violet-200 !py-4 !pl-13 !pr-20 text-base shadow-lg shadow-violet-600/10 dark:!border-violet-500/30"
              aria-label="Search tools"
            />
            <kbd className="absolute right-5 top-1/2 hidden -translate-y-1/2 rounded-md border border-neutral-300 bg-neutral-100 px-1.5 py-0.5 text-xs font-semibold opacity-60 sm:block dark:border-neutral-700 dark:bg-neutral-800">Ctrl K</kbd>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="font-medium opacity-55">Popular:</span>
            {POPULAR.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setQuery(p)}
                className="rounded-full border border-neutral-300/80 bg-white/70 px-3 py-1 font-medium transition hover:border-violet-400 hover:text-violet-700 dark:border-neutral-700 dark:bg-neutral-900/70 dark:hover:text-violet-300"
              >
                {p}
              </button>
            ))}
          </div>

          <dl className="mx-auto mt-10 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-2xl border border-neutral-200/80 bg-white/75 px-3 py-4 shadow-sm backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/75">
                <s.icon className="mx-auto h-5 w-5" style={{ color: s.color }} aria-hidden="true" />
                <dd className="mt-1.5 text-2xl font-extrabold tracking-tight">{s.value}</dd>
                <dt className="text-xs font-medium opacity-60">{s.label}</dt>
              </div>
            ))}
          </dl>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium opacity-75">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-500" /> Files never leave your device</span>
            <span className="inline-flex items-center gap-1.5"><Zap className="h-4 w-4 text-amber-500" /> Instant, no queues</span>
            <span className="inline-flex items-center gap-1.5"><WifiOff className="h-4 w-4 text-sky-500" /> Works offline after first load</span>
          </div>
        </div>
      </section>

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
                  className="group relative overflow-hidden rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-900"
                >
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 opacity-80" style={{ background: `linear-gradient(90deg, ${c.accent}, transparent)` }} />
                  <span
                    className="mb-4 grid h-12 w-12 place-items-center rounded-2xl transition group-hover:scale-110"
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
              className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-pink-600 via-fuchsia-600 to-violet-700 p-5 text-left text-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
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

            <section id="featured" className="mb-12 scroll-mt-24">
              <SectionHeading title="Featured tools" sub="Hand-picked essentials people reach for every day." />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {featured.map((t) => <ToolCard key={t.slug} tool={t} />)}
              </div>
            </section>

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
