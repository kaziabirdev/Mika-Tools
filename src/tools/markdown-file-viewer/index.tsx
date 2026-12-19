import { useMemo, useState } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { downloadText } from '../../lib/utils';
import { Dropzone, DownloadButton } from '../../components/ui/primitives';

const SAMPLE = '# Project Notes\n\nWelcome to **Mika Tools**.\n\n## Checklist\n\n- [x] Build the app\n- [ ] Ship 600 tools\n\n| Tool | Status |\n| --- | --- |\n| QR Generator | Live |\n\n> Everything runs in your browser.\n\n```js\nconsole.log("hello");\n```';

export default function MarkdownFileViewer() {
  const [input, setInput] = useState(SAMPLE);
  const [name, setName] = useState('sample.md');
  const html = useMemo(() => {
    if (!input.trim()) return '';
    const clean = DOMPurify.sanitize(marked.parse(input, { async: false }) as string);
    // External links open in a new tab so clicking one never loses the document.
    return clean.replace(/<a href="(https?:[^"]*)"/g, '<a href="$1" target="_blank" rel="noopener noreferrer"');
  }, [input]);
  const words = input.trim() ? input.trim().split(/\s+/).length : 0;

  const exportHtml = () => {
    const title = name.replace(/\.[^.]+$/, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    downloadText(
      `<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>${title}</title>` +
      `<style>body{font-family:system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;line-height:1.6}` +
      `table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:6px 12px}` +
      `code{background:#f0f0f0;padding:2px 6px;border-radius:4px}pre{background:#f0f0f0;padding:16px;overflow:auto}` +
      `blockquote{border-left:4px solid #ccc;margin-left:0;padding-left:16px;color:#555}</style></head>` +
      `<body>\n${html}\n</body></html>`,
      title + '.html');
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone accept=".md,.markdown,.txt,text/markdown" compact
          onFiles={async (f) => { setInput(await f[0].text()); setName(f[0].name); }}
          hint="Open a .md file to read it rendered — or paste Markdown below." />
        <p className="text-sm opacity-80"><strong>{name}</strong> · {words.toLocaleString()} words · rendered with marked, sanitized with DOMPurify (scripts stripped).</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="panel">
          <span className="label">Markdown source</span>
          <textarea aria-label="Markdown source" className="input min-h-72 resize-y font-mono text-sm" value={input}
            onChange={(e) => setInput(e.target.value)} />
        </div>
        <div className="panel">
          <span className="label">Rendered preview</span>
          <div className="prose max-w-none dark:prose-invert [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:text-2xl [&_h2]:font-bold [&_ul]:list-disc [&_ul]:pl-6 [&_table]:border-collapse [&_td]:border [&_td]:px-3 [&_td]:py-1 [&_th]:border [&_th]:px-3 [&_th]:py-1 [&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_blockquote]:opacity-80 [&_code]:font-mono [&_a]:text-violet-600 [&_a]:underline"
            dangerouslySetInnerHTML={{ __html: html }} />
          <div className="mt-4">
            <DownloadButton label="Export as HTML file" disabled={!html} onClick={exportHtml} />
          </div>
        </div>
      </div>
    </div>
  );
}
