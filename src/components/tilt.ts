import type { PointerEvent } from 'react';

/** Subtle 3D tilt + cursor glow for cards (fine-pointer devices only). */
export function tiltMove(e: PointerEvent<HTMLElement>) {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width;
  const py = (e.clientY - r.top) / r.height;
  el.style.setProperty('--mx', `${px * 100}%`);
  el.style.setProperty('--my', `${py * 100}%`);
  el.style.setProperty('--ry', `${(px - 0.5) * 7}deg`);
  el.style.setProperty('--rx', `${(0.5 - py) * 7}deg`);
}

export function tiltLeave(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  el.style.setProperty('--rx', '0deg');
  el.style.setProperty('--ry', '0deg');
}
