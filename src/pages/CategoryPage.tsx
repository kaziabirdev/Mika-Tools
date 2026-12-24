import { useEffect, useState, type CSSProperties } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowRight, ChevronRight, Search, ShieldCheck } from 'lucide-react';
import { CATEGORIES, categoryBySlug } from '../registry/categories';
import { TOOLS, toolsByCategory } from '../registry/tools';
import ToolCard from '../components/ToolCard';

export default function CategoryPage() {
  const { slug } = useParams();
  const [query, setQuery] = useState('');

  useEffect(() => {
    setQuery('');
  }, [slug]);

  const category = slug ? categoryBySlug(slug) : undefined;
  if (!category) return <Navigate to="/" replace />;

  const Icon = category.icon;
  const tools = toolsByCategory(category.id);
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? tools.filter((t) =>
        [t.name, t.shortDescription, ...t.keywords]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery),
      )
    : tools;

  const accentStyle = {
    '--accent-text': category.accentText,
    '--accent-text-dark': category.accentTextDark,
  } as CSSProperties;

  return (
    <div>
      <nav
        className="text-muted-2 mb-5 flex flex-wrap items-center gap-1 text-sm"
        aria-label="Breadcrumb"
      >
        <Link
          to="/"
          className="hover:text-violet-700 dark:hover:text-violet-300"
        >
          Home
        </Link>
        <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        <Link
          to="/#categories"
          className="hover:text-violet-700 dark:hover:text-violet-300"
        >
          Categories
        </Link>
        <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span
          className="font-semibold text-neutral-900 dark:text-white"
          aria-current="page"
        >
          {category.name}
        </span>
      </nav>

      <header className="relative overflow-hidden rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-[#13131b]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full blur-3xl"
          style={{ background: `${category.accent}26` }}
        />
        <div className="relative flex flex-wrap items-start gap-5">
          <span
            className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl"
            style={{ background: `${category.accent}1f` }}
          >
            <Icon
              className="accent-text h-8 w-8"
              style={accentStyle}
              aria-hidden="true"
            />
          </span>
          <div className="min-w-0 flex-1">
            <p
              className="accent-text text-xs font-bold uppercase tracking-[0.08em]"
              style={accentStyle}
            >
              Category · {tools.length} tools
            </p>
            <h1 className="mt-1 text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
              {category.name}
            </h1>
            <p className="text-muted-2 mt-2 max-w-2xl leading-relaxed">
              {category.description} {tools.length} free tools that run entirely
              in your browser — no uploads, no sign-up, no ads.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                No uploads · no sign-up
              </span>
              <span className="inline-flex items-center rounded-full border border-neutral-200 px-3 py-1 text-neutral-700 tabular-nums dark:border-white/10 dark:text-neutral-300">
                {tools.length} tools · 100% free
              </span>
            </div>
          </div>
        </div>
      </header>

      <div
        role="group"
        className="mt-6 flex flex-wrap gap-2"
        aria-label="Other categories"
      >
        {CATEGORIES.map((c) => {
          const CIcon = c.icon;
          const active = c.id === category.id;
          return (
            <Link
              key={c.id}
              to={`/category/${c.slug}`}
              aria-current={active ? 'page' : undefined}
              className={`chip min-h-[40px] ${active ? 'chip-active' : ''}`}
            >
              <CIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{c.name}</span>
              <span
                className={`text-xs tabular-nums ${
                  active
                    ? 'text-neutral-300 dark:text-neutral-600'
                    : 'text-muted-2'
                }`}
              >
                {toolsByCategory(c.id).length}
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mt-6">
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-neutral-400"
            aria-hidden="true"
          />
          <input
            type="search"
            name="category-search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input !pl-10"
            placeholder={`Search ${category.name}…`}
            aria-label={`Search ${category.name} tools`}
          />
        </div>
        <p
          className="text-muted-2 mt-3 min-h-5 text-sm tabular-nums"
          aria-live="polite"
        >
          {normalizedQuery ? `${filtered.length} of ${tools.length} tools` : ''}
        </p>
      </div>

      {filtered.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((t) => (
            <ToolCard key={t.slug} tool={t} />
          ))}
        </div>
      ) : (
        <div className="panel mt-6 py-10 text-center">
          <p className="text-muted-2">
            No tools in {category.name} match “{query.trim()}”.
          </p>
          <button
            type="button"
            className="btn-secondary mt-4"
            onClick={() => setQuery('')}
          >
            Clear search
          </button>
        </div>
      )}

      <section className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-6 dark:border-white/10 dark:bg-[#13131b]">
        <div>
          <h2 className="font-bold tracking-tight">
            Looking for something else?
          </h2>
          <p className="text-muted-2 mt-1 text-sm tabular-nums">
            {TOOLS.length} tools across {CATEGORIES.length} categories — all
            free, all private.
          </p>
        </div>
        <Link to="/#categories" className="btn-secondary">
          Browse all categories
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
