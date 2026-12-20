import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import type { Tool } from '../registry/tools';
import { categoryById } from '../registry/categories';
import { useFavorites } from '../hooks/useLocalStorage';
import { tiltLeave, tiltMove } from './tilt';

export default function ToolCard({ tool }: { tool: Tool }) {
  const category = categoryById(tool.categoryId);
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(tool.slug);
  const Icon = tool.iconComponent;
  return (
    <div data-reveal onPointerMove={tiltMove} onPointerLeave={tiltLeave} className="premium-card group relative overflow-hidden rounded-3xl border border-neutral-200/90 bg-white p-5 hover:border-violet-300 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-violet-700">
      <button type="button" aria-label={fav ? 'Remove from favorites' : 'Add to favorites'} aria-pressed={fav}
        onClick={() => toggle(tool.slug)}
        className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full opacity-0 transition hover:bg-amber-400/15 group-hover:opacity-100 focus:opacity-100"
        style={fav ? { opacity: 1 } : undefined}>
        <Star className={`h-4.5 w-4.5 ${fav ? 'fill-amber-400 text-amber-400' : 'opacity-50'}`} />
      </button>
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 opacity-0 transition group-hover:opacity-100" style={{ background: `linear-gradient(90deg, ${category?.accent}, transparent)` }} />
      <Link to={`/tools/${tool.slug}`} className="block">
        <span className="card-icon mb-3 grid h-11 w-11 place-items-center rounded-xl"
          style={{ background: `${category?.accent}22`, color: category?.accent }}>
          <Icon className="h-5.5 w-5.5" />
        </span>
        <h3 className="font-bold leading-snug tracking-tight">{tool.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm opacity-65">{tool.shortDescription}</p>
      </Link>
    </div>
  );
}
