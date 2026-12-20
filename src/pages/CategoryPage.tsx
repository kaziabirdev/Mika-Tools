import { Link, Navigate, useParams } from 'react-router-dom';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import { CATEGORIES, categoryBySlug } from '../registry/categories';
import { toolsByCategory } from '../registry/tools';
import ToolCard from '../components/ToolCard';

export default function CategoryPage() {
  const { slug } = useParams();
  const category = slug ? categoryBySlug(slug) : undefined;
  if (!category) return <Navigate to="/" replace />;
  const Icon = category.icon;
  const tools = toolsByCategory(category.id);
  return (
    <div>
      <nav className="mb-5 flex items-center gap-1 text-sm opacity-70" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-violet-600 dark:hover:text-violet-300">Home</Link>
        <ChevronRight className="h-4 w-4" />
        <Link to="/#categories" className="hover:text-violet-600 dark:hover:text-violet-300">Categories</Link>
        <ChevronRight className="h-4 w-4" />
        <span className="font-semibold opacity-100" aria-current="page">{category.name}</span>
      </nav>

      <div
        className="hero-shell relative mb-8 overflow-hidden rounded-[2rem] border border-neutral-200/90 bg-white/90 p-6 backdrop-blur sm:p-8 dark:border-neutral-800 dark:bg-neutral-900/90"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full blur-3xl"
          style={{ background: `${category.accent}33` }}
        />
        <div className="relative flex flex-wrap items-start gap-4">
          <span
            className="grid h-16 w-16 shrink-0 place-items-center rounded-3xl shadow-md"
            style={{ background: `${category.accent}22`, color: category.accent }}
          >
            <Icon className="h-8 w-8" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{category.name}</h1>
            <p className="mt-2 max-w-2xl leading-relaxed opacity-70">
              {category.description} {tools.length} free tools, all running in your browser.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-full px-3 py-1" style={{ background: `${category.accent}1f`, color: category.accent }}>
                {tools.length} tools
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1 text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" /> No uploads · no sign-up
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Jump to another category */}
      <div className="mb-8 flex flex-wrap gap-2" aria-label="Other categories">
        {CATEGORIES.map((c) => {
          const CIcon = c.icon;
          const active = c.id === category.id;
          return (
            <Link
              key={c.id}
              to={`/category/${c.slug}`}
              aria-current={active ? 'page' : undefined}
              className={`chip ${active ? 'chip-active' : ''}`}
            >
              <CIcon className="h-4 w-4" /> {c.name}
              <span className="text-xs opacity-60">{toolsByCategory(c.id).length}</span>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tools.map((t) => <ToolCard key={t.slug} tool={t} />)}
      </div>
    </div>
  );
}
