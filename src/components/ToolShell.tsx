import { Component, Suspense, useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ShieldCheck, Star } from 'lucide-react';
import { relatedTools, type Tool } from '../registry/tools';
import { categoryById } from '../registry/categories';
import { SITE } from '../config/site';
import { useFavorites, useRecentTools } from '../hooks/useLocalStorage';
import { LoadingSpinner } from './ui/primitives';
import ToolCard from './ToolCard';

class ToolErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div className="panel text-center">
          <p className="font-semibold text-red-600 dark:text-red-400">This tool hit an unexpected error.</p>
          <p className="mt-1 text-sm opacity-65">{this.state.error.message}</p>
          <button type="button" className="btn-secondary mt-4" onClick={() => this.setState({ error: null })}>Try again</button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function ToolShell({ tool }: { tool: Tool }) {
  const category = categoryById(tool.categoryId);
  const { isFavorite, toggle } = useFavorites();
  const { record } = useRecentTools();
  const fav = isFavorite(tool.slug);
  const Icon = tool.iconComponent;
  const ToolComponent = tool.component;

  useEffect(() => { record(tool.slug); }, [tool.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const prevTitle = document.title;
    document.title = `${tool.name} — Free Online Tool | ${SITE.name}`;
    const meta = document.querySelector('meta[name="description"]');
    const prevDesc = meta?.getAttribute('content') ?? '';
    meta?.setAttribute('content', `${tool.shortDescription} Free, private, 100% browser-based — no uploads.`);
    return () => { document.title = prevTitle; meta?.setAttribute('content', prevDesc); };
  }, [tool]);

  return (
    <div>
      <nav className="mb-5 flex flex-wrap items-center gap-1 text-sm opacity-70" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-violet-600">Home</Link>
        <ChevronRight className="h-4 w-4" />
        {category && <Link to={`/category/${category.slug}`} className="hover:text-violet-600">{category.name}</Link>}
        <ChevronRight className="h-4 w-4" />
        <span className="font-semibold opacity-100">{tool.name}</span>
      </nav>

      <div className="mb-6 flex flex-wrap items-start gap-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl"
          style={{ background: `${category?.accent}22`, color: category?.accent }}>
          <Icon className="h-7 w-7" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{tool.name}</h1>
          <p className="mt-1 opacity-70">{tool.shortDescription}</p>
          <span className="mt-2.5 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-500/12 px-3 py-1 text-[11px] font-semibold text-emerald-700 sm:text-xs dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" /> 100% Browser-Based • No Data Uploaded
          </span>
        </div>
        <button type="button" onClick={() => toggle(tool.slug)} aria-pressed={fav}
          className="btn-secondary !px-4">
          <Star className={`h-4 w-4 ${fav ? 'fill-amber-400 text-amber-400' : ''}`} />
          {fav ? 'Favorited' : 'Favorite'}
        </button>
      </div>

      <ToolErrorBoundary>
        <Suspense fallback={<div className="panel"><LoadingSpinner label={`Loading ${tool.name}…`} /></div>}>
          <ToolComponent />
        </Suspense>
      </ToolErrorBoundary>

      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="panel">
          <h2 className="mb-3 text-lg font-bold">How to use</h2>
          <ol className="list-decimal space-y-2 pl-5 text-sm opacity-85">
            {tool.howToSteps.map((s) => <li key={s}>{s}</li>)}
          </ol>
        </div>
        <div className="panel">
          <h2 className="mb-3 text-lg font-bold">Frequently asked questions</h2>
          <div className="space-y-3">
            {tool.faqs.map((f) => (
              <details key={f.q} className="group">
                <summary className="cursor-pointer text-sm font-semibold">{f.q}</summary>
                <p className="mt-1 text-sm opacity-75">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-bold">Related tools</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {relatedTools(tool).map((t) => <ToolCard key={t.slug} tool={t} />)}
        </div>
      </section>
    </div>
  );
}
