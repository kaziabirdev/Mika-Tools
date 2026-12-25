import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import type { Tool } from '../registry/tools';
import { categoryById } from '../registry/categories';
import { useFavorites } from '../hooks/useLocalStorage';

export default function ToolCard({ tool }: { tool: Tool }) {
  const category = categoryById(tool.categoryId);
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(tool.slug);
  const Icon = tool.iconComponent;

  return (
    <div className="group relative rounded-[14px] border border-neutral-200 bg-white p-4 shadow-[0_1px_2px_rgb(16_24_40/0.04)] transition-[border-color,box-shadow] duration-200 hover:border-violet-300 hover:shadow-md dark:border-white/10 dark:bg-[#13131b] dark:hover:border-violet-400/40">
      <button
        type="button"
        aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
        aria-pressed={fav}
        onClick={() => toggle(tool.slug)}
        className={`absolute right-2.5 top-2.5 grid h-9 w-9 place-items-center rounded-lg text-neutral-400 transition hover:bg-amber-400/15 hover:text-amber-500 focus-visible:opacity-100 ${
          fav ? 'opacity-100' : 'opacity-60 group-hover:opacity-100'
        }`}
      >
        <Star
          aria-hidden="true"
          className={`h-4.5 w-4.5 ${fav ? 'fill-amber-400 text-amber-400' : ''}`}
        />
      </button>
      <Link to={`/tools/${tool.slug}`} className="block">
        <span className="mb-3 grid h-10 w-10 place-items-center rounded-[10px] border border-neutral-200/70 bg-neutral-100 dark:border-white/10 dark:bg-white/5">
          <Icon aria-hidden="true" className="h-5 w-5 text-neutral-700 dark:text-neutral-200" />
        </span>
        {category && (
          <span className="text-muted-2 inline-flex items-center gap-1.5 text-xs font-medium">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ background: category.accent }}
            />
            {category.name}
          </span>
        )}
        <h3 className="mt-1 pr-8 text-[15px] font-semibold leading-snug tracking-tight">
          {tool.name}
        </h3>
        <p className="text-muted-2 mt-1 line-clamp-2 min-h-10 text-sm leading-relaxed">
          {tool.shortDescription}
        </p>
      </Link>
    </div>
  );
}
