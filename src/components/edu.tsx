import type { ReactNode } from 'react';

export const randInt = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function downloadText(filename: string, text: string, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export function speak(text: string) {
  if (!('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.85;
  window.speechSynthesis.speak(u); return true;
}
export function ScoreBar({ correct, total }: { correct: number; total: number }) {
  return (
    <p className="text-sm font-semibold" aria-live="polite">
      Score: {correct} / {total}{total > 0 ? ` (${Math.round((correct / total) * 100)}%)` : ''}
    </p>
  );
}
export function BigCard({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick}
      className="flex min-h-44 w-full flex-col items-center justify-center gap-2 rounded-3xl border border-neutral-200 bg-gradient-to-br from-pink-50 to-violet-50 p-6 text-center shadow-sm transition hover:shadow dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-800">
      {children}
    </button>
  );
}
export const btnRow = 'flex flex-wrap items-center gap-2';
