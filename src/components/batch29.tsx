import type { ReactNode } from 'react';
import { OutputPanel } from './devtool';

export { TextField, AreaField, SelectField, CheckField, Note, grid2, grid3 } from './batch28';
export { OutputPanel };

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Live preview of a generated HTML/CSS/JS snippet in a sandboxed iframe. */
export function SnippetPreview({ html, height = 260, label = 'Live preview' }: {
  html: string; height?: number; label?: string;
}) {
  const doc = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-family:system-ui,sans-serif;margin:0;padding:16px;color:#111;background:#fff}</style></head><body>${html}</body></html>`;
  return (
    <div className="panel space-y-2">
      <span className="label !mb-0">{label}</span>
      <iframe title={label} sandbox="allow-scripts" srcDoc={doc}
        className="w-full rounded-xl border border-neutral-200 bg-white dark:border-neutral-700"
        style={{ height }} />
    </div>
  );
}

export function PreviewBox({ children, label = 'Live preview' }: { children: ReactNode; label?: string }) {
  return (
    <div className="panel space-y-3">
      <span className="label !mb-0">{label}</span>
      <div className="rounded-xl bg-neutral-50 p-5 dark:bg-neutral-800/60">{children}</div>
    </div>
  );
}

export function LinkResult({ url, label }: { url: string; label: string }) {
  const html = `<a href="${esc(url)}">${esc(label)}</a>`;
  return (
    <div className="space-y-4">
      <div className="panel space-y-3">
        <span className="label !mb-0">Your link</span>
        <p className="break-all font-mono text-sm">{url}</p>
        <a className="btn-primary inline-flex" href={url} target="_blank" rel="noopener noreferrer">Open link</a>
      </div>
      <OutputPanel label="HTML link code" value={html} downloadName="link.html" />
    </div>
  );
}

export const num = (s: string, fallback: number) => {
  const n = Number(s);
  return Number.isFinite(n) ? n : fallback;
};
