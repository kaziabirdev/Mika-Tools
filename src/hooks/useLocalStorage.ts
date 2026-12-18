import { useCallback, useEffect, useState } from 'react';

export function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeLS(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
}

const listeners = new Set<() => void>();
function emit() { listeners.forEach((l) => l()); }

export function useStoredList(key: string, max = 50) {
  const [items, setItems] = useState<string[]>(() => readLS<string[]>(key, []));
  useEffect(() => {
    const sync = () => setItems(readLS<string[]>(key, []));
    listeners.add(sync);
    return () => { listeners.delete(sync); };
  }, [key]);
  const update = useCallback((next: string[]) => {
    const capped = next.slice(0, max);
    writeLS(key, capped);
    setItems(capped);
    emit();
  }, [key, max]);
  return [items, update] as const;
}

export function useFavorites() {
  const [favorites, setFavorites] = useStoredList('mika-tools:favorites');
  const toggle = useCallback((slug: string) => {
    setFavorites(favorites.includes(slug) ? favorites.filter((s) => s !== slug) : [slug, ...favorites]);
  }, [favorites, setFavorites]);
  const isFavorite = useCallback((slug: string) => favorites.includes(slug), [favorites]);
  return { favorites, toggle, isFavorite };
}

export function useRecentTools() {
  const [recent, setRecent] = useStoredList('mika-tools:recent', 8);
  const record = useCallback((slug: string) => {
    setRecent([slug, ...recent.filter((s) => s !== slug)]);
  }, [recent, setRecent]);
  return { recent, record };
}

export type ThemeChoice = 'system' | 'light' | 'dark';

export function useTheme() {
  const [choice, setChoice] = useState<ThemeChoice>(() => readLS<ThemeChoice>('mika-tools:theme', 'system'));
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const isDark = choice === 'dark' || (choice === 'system' && mq.matches);
      setDark(isDark);
      document.documentElement.classList.toggle('dark', isDark);
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [choice]);
  const toggle = useCallback(() => {
    setChoice((prev) => {
      const next: ThemeChoice = prev === 'dark' ? 'light' : 'dark';
      writeLS('mika-tools:theme', next);
      return next;
    });
  }, []);
  return { dark, toggle, choice };
}
