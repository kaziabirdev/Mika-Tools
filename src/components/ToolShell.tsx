import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Link2,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { relatedTools, toolsByCategory, type Tool } from '../registry/tools';
import { categoryById } from '../registry/categories';
import { SITE } from '../config/site';
import { useFavorites, useRecentTools } from '../hooks/useLocalStorage';
import { LoadingSpinner } from './ui/primitives';
import ToolCard from './ToolCard';

class ToolErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="panel text-center">
          <p className="font-semibold text-red-600 dark:text-red-400">
            This tool hit an unexpected error.
          </p>
          <p className="text-muted-2 mt-1 text-sm">
            {this.state.error.message}
          </p>
          <button
            type="button"
            className="btn-secondary mt-4"
            onClick={() => this.setState({ error: null })}
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function ToolShell({ tool }: { tool: Tool }) {
  const category = categoryById(tool.categoryId);
  const categoryCount = category ? toolsByCategory(category.id).length : 0;
  const { isFavorite, toggle } = useFavorites();
  const { record } = useRecentTools();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const fav = isFavorite(tool.slug);
  const Icon = tool.iconComponent;
  const ToolComponent = tool.component;

  const accentStyle = category
    ? ({
        '--accent-text': category.accentText,
        '--accent-text-dark': category.accentTextDark,
      } as CSSProperties)
    : undefined;

  useEffect(() => {
    record(tool.slug);
  }, [tool.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const prevTitle = document.title;
    document.title = `${tool.name} — Free Online Tool | ${SITE.name}`;
    const meta = document.querySelector('meta[name="description"]');
    const prevDesc = meta?.getAttribute('content') ?? '';
    meta?.setAttribute(
      'content',
      `${tool.shortDescription} Free, private, 100% browser-based — no uploads.`,
    );
    return () => {
      document.title = prevTitle;
      meta?.setAttribute('content', prevDesc);
    };
  }, [tool]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      // Clipboard API unavailable or blocked; leave button unchanged.
    }
  }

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
        {category && (
          <>
            <Link
              to={`/category/${category.slug}`}
              className="hover:text-violet-700 dark:hover:text-violet-300"
            >
              {category.name}
            </Link>
            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </>
        )}
        <span
          className="font-semibold text-neutral-900 dark:text-white"
          aria-current="page"
        >
          {tool.name}
        </span>
      </nav>

      <header className="flex flex-wrap items-start gap-4">
        <span
          className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl"
          style={category ? { background: `${category.accent}1f` } : undefined}
        >
          <Icon
            className="accent-text h-7 w-7"
            style={accentStyle}
            aria-hidden="true"
          />
        </span>
        <div className="min-w-0 flex-1">
          {category && (
            <Link
              to={`/category/${category.slug}`}
              className="accent-text inline-block text-xs font-bold uppercase tracking-[0.08em] hover:underline"
              style={accentStyle}
            >
              {category.name}
            </Link>
          )}
          <h1 className="mt-1 text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
            {tool.name}
          </h1>
          <p className="text-muted-2 mt-2 max-w-2xl leading-relaxed">
            {tool.shortDescription}
          </p>
          <div className="mt-3.5 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              100% browser-based · No data uploaded
            </span>
            <span className="inline-flex items-center rounded-full border border-neutral-200 px-3 py-1 text-neutral-700 dark:border-white/10 dark:text-neutral-300">
              Free · No sign-up
            </span>
            {category && (
              <span className="inline-flex items-center rounded-full border border-neutral-200 px-3 py-1 text-neutral-700 tabular-nums dark:border-white/10 dark:text-neutral-300">
                {categoryCount} {category.name}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => toggle(tool.slug)}
            aria-pressed={fav}
            className="btn-secondary !px-4"
          >
            <Star
              className={`h-4 w-4 ${fav ? 'fill-amber-400 text-amber-400' : ''}`}
              aria-hidden="true"
            />
            {fav ? 'Favorited' : 'Favorite'}
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="btn-secondary !px-4"
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            ) : (
              <Link2 className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied' : 'Copy link'}</span>
          </button>
        </div>
      </header>

      <div className="mt-6">
        <ToolErrorBoundary>
          <Suspense
            fallback={
              <div className="panel">
                <LoadingSpinner label={`Loading ${tool.name}…`} />
              </div>
            }
          >
            <ToolComponent />
          </Suspense>
        </ToolErrorBoundary>
      </div>

      <div className="mt-10 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 dark:border-emerald-400/20 dark:bg-emerald-400/5">
        <ShieldCheck
          className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
          aria-hidden="true"
        />
        <p className="text-sm leading-relaxed">
          <strong className="font-semibold text-neutral-900 dark:text-white">
            Private by design.{' '}
          </strong>
          <span className="text-neutral-700 dark:text-neutral-300">
            This tool runs 100% in your browser. Your files and text are never
            uploaded, stored, or tracked.
          </span>
        </p>
      </div>

      <section className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="panel !p-6">
          <h2 className="text-lg font-extrabold tracking-tight">How to use</h2>
          <ol className="mt-4 space-y-3">
            {tool.howToSteps.map((s, i) => (
              <li key={s} className="flex gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-violet-700 text-xs font-bold text-white tabular-nums dark:bg-violet-500">
                  {i + 1}
                </span>
                <span className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                  {s}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="panel !p-6">
          <h2 className="text-lg font-extrabold tracking-tight">
            Frequently asked questions
          </h2>
          <div className="mt-3">
            {tool.faqs.map((f) => (
              <details
                key={f.q}
                className="group border-b border-neutral-100 py-3 last:border-0 dark:border-white/5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold [&::-webkit-details-marker]:hidden">
                  <span>{f.q}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="text-muted-2 mt-2 text-sm leading-relaxed">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-extrabold tracking-tight">
            Related tools
          </h2>
          {category && (
            <Link
              to={`/category/${category.slug}`}
              className="accent-text inline-flex items-center gap-1 text-sm font-bold hover:underline"
              style={accentStyle}
            >
              View all {category.name}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {relatedTools(tool).map((t) => (
            <ToolCard key={t.slug} tool={t} />
          ))}
        </div>
      </section>
    </div>
  );
}
