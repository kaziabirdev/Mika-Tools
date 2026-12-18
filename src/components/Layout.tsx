import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { SITE } from '../config/site';
import { CATEGORIES } from '../registry/categories';
import { TOOLS } from '../registry/tools';
import { useTheme } from '../hooks/useLocalStorage';
import CommandSearch from './CommandSearch';

export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id="tb-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#db2777" />
          <stop offset="1" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill="url(#tb-grad)" />
      <path d="M14 20h36v9H39v21h-9V29H14z" fill="#fff" />
      <circle cx="50" cy="46" r="4.5" fill="#fff" opacity="0.85" />
    </svg>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  const { dark, toggle } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 border-b border-neutral-200/70 bg-white/85 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
          <Link to="/" className="flex items-center gap-2.5 font-extrabold tracking-tight">
            <Logo />
            <span className="text-lg">{SITE.name.split(' ')[0]}<span className="bg-gradient-to-r from-pink-600 to-violet-600 bg-clip-text text-transparent">{SITE.name.split(' ').slice(1).join(' ')}</span></span>
          </Link>
          <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Categories">
            {CATEGORIES.map((c) => (
              <NavLink key={c.id} to={`/category/${c.slug}`}
                className={({ isActive }) => `rounded-full px-3 py-1.5 text-sm font-medium transition hover:bg-violet-500/10 ${isActive ? 'text-violet-600 dark:text-violet-400' : 'opacity-75'}`}>
                {c.name.replace(' Tools', '')}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-full border border-neutral-300 px-3.5 py-2 text-sm opacity-80 transition hover:border-violet-400 dark:border-neutral-700"
              aria-label="Search tools">
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Search {TOOLS.length} tools</span>
              <kbd className="hidden rounded border border-neutral-300 px-1 text-[11px] sm:inline dark:border-neutral-700">Ctrl K</kbd>
            </button>
            <button type="button" onClick={toggle} aria-label="Toggle theme"
              className="grid h-10 w-10 place-items-center rounded-full border border-neutral-300 transition hover:border-violet-400 dark:border-neutral-700">
              {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button type="button" onClick={() => setMenuOpen((o) => !o)} aria-label="Menu"
              className="grid h-10 w-10 place-items-center rounded-full border border-neutral-300 dark:border-neutral-700 lg:hidden">
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="border-t border-neutral-200 px-4 py-3 dark:border-neutral-800 lg:hidden" aria-label="Categories mobile">
            {CATEGORIES.map((c) => (
              <NavLink key={c.id} to={`/category/${c.slug}`} onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-2.5 font-medium hover:bg-violet-500/10">
                {c.name}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>

      <footer className="border-t border-neutral-200 dark:border-neutral-800">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5 font-extrabold"><Logo size={28} /> {SITE.name}</div>
            <p className="mt-3 text-sm opacity-65">{SITE.description}</p>
          </div>
          <div>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide opacity-60">Categories</h3>
            <ul className="space-y-2 text-sm">
              {CATEGORIES.map((c) => (
                <li key={c.id}><Link className="opacity-75 hover:text-violet-600 hover:opacity-100" to={`/category/${c.slug}`}>{c.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide opacity-60">Privacy promise</h3>
            <p className="text-sm opacity-65">
              Every tool runs 100% in your browser. Files and text are never uploaded,
              there are no accounts and no tracking of your content.
            </p>
          </div>
        </div>
        <div className="border-t border-neutral-200 py-4 text-center text-xs opacity-55 dark:border-neutral-800">
          {SITE.name} — {TOOLS.length} free tools, private by design.
        </div>
      </footer>

      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
