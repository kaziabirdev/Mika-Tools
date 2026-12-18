import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Search, ShieldCheck, Sparkles, Star, WifiOff, Zap } from 'lucide-react';
import { SITE } from '../config/site';
import { CATEGORIES } from '../registry/categories';
import { featuredTools, searchTools, toolBySlug, toolsByCategory, TOOLS } from '../registry/tools';
import { useFavorites, useRecentTools } from '../hooks/useLocalStorage';
import ToolCard from '../components/ToolCard';

export default function Home() {
  const [query, setQuery] = useState('');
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

  return (
    <div>
      {/* Hero */}
      <section className="py-8 text-center sm:py-12">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 px-3.5 py-1.5 text-xs font-bold text-violet-700 dark:text-violet-300">
          <Sparkles className="h-3.5 w-3.5" /> {TOOLS.length} free tools • no sign-up • no uploads
        </span>
        <h1 className="mx-auto mt-5 max-w-2xl text-4xl font-extrabold tracking-tight sm:text-5xl">
          All your everyday tools,{' '}
          <span className="bg-gradient-to-r from-pink-600 to-violet-600 bg-clip-text text-transparent">private by design.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl opacity-70">{SITE.description}</p>
        <div className="relative mx-auto mt-7 max-w-xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 opacity-45" />
          <input value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${TOOLS.length} tools — try “pdf”, “qr”, “json”…`}
            className="input !rounded-full !py-3.5 !pl-12 !pr-20 shadow-sm" aria-label="Search tools" />
          <kbd className="absolute right-4 top-1/2 hidden -translate-y-1/2 rounded border border-neutral-300 px-1.5 text-xs opacity-55 sm:block dark:border-neutral-700">Ctrl K</kbd>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium opacity-75">
          <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-500" /> Files never leave your device</span>
          <span className="inline-flex items-center gap-1.5"><Zap className="h-4 w-4 text-amber-500" /> Instant, no queues</span>
          <span className="inline-flex items-center gap-1.5"><WifiOff className="h-4 w-4 text-sky-500" /> Works offline after first load</span>
        </div>
      </section>

      {/* Category pills */}
      <div className="mb-8 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Filter by category">
        <button type="button" onClick={() => setActiveCat('all')} className={`chip ${activeCat === 'all' ? 'chip-active' : ''}`}>
          All tools
        </button>
        {CATEGORIES.map((c) => {
          const Icon = c.icon;
          return (
            <button key={c.id} type="button" onClick={() => setActiveCat(c.id)}
              className={`chip ${activeCat === c.id ? 'chip-active' : ''}`}>
              <Icon className="h-4 w-4" /> {c.name}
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
            <section className="mb-10">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><Star className="h-5 w-5 fill-amber-400 text-amber-400" /> Favorites</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {favTools.map((t) => t && <ToolCard key={t.slug} tool={t} />)}
              </div>
            </section>
          )}
          {recentTools.length > 0 && (
            <section className="mb-10">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><Clock className="h-5 w-5 opacity-60" /> Recently used</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {recentTools.map((t) => t && <ToolCard key={t.slug} tool={t} />)}
              </div>
            </section>
          )}

          <section className="mb-12">
            <h2 className="mb-4 text-lg font-bold">Featured tools</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {featuredTools().map((t) => <ToolCard key={t.slug} tool={t} />)}
            </div>
          </section>

          <section className="mb-12">
            <h2 className="mb-4 text-lg font-bold">Tool categories</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CATEGORIES.map((c) => {
                const Icon = c.icon;
                return (
                  <Link key={c.id} to={`/category/${c.slug}`}
                    className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900">
                    <span className="mb-3 grid h-11 w-11 place-items-center rounded-xl" style={{ background: `${c.accent}22`, color: c.accent }}>
                      <Icon className="h-5.5 w-5.5" />
                    </span>
                    <h3 className="font-bold">{c.name} <span className="text-sm font-medium opacity-50">· {toolsByCategory(c.id).length} tools</span></h3>
                    <p className="mt-1 text-sm opacity-65">{c.description}</p>
                  </Link>
                );
              })}
            </div>
          </section>

          {CATEGORIES.map((c) => (
            <section key={c.id} className="mb-10">
              <div className="mb-4 flex items-baseline justify-between">
                <h2 className="text-lg font-bold">{c.name}</h2>
                <Link to={`/category/${c.slug}`} className="text-sm font-medium text-violet-600 hover:underline dark:text-violet-400">View all</Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {/* Cap per-section cards so the homepage stays light at 600 tools. */}
                {toolsByCategory(c.id).slice(0, 8).map((t) => <ToolCard key={t.slug} tool={t} />)}
              </div>
              {toolsByCategory(c.id).length > 8 && (
                <Link to={`/category/${c.slug}`} className="btn-secondary mt-4">
                  View all {toolsByCategory(c.id).length} {c.name.toLowerCase()}
                </Link>
              )}
            </section>
          ))}
        </>
      )}
    </div>
  );
}
