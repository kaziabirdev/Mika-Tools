import { useMemo, useState } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { TextIO } from '../../components/texttool';

const SAMPLE = '# Mika Tools\n\nFree tools that run **100% in your browser**.\n\n- No uploads\n- No sign-up\n\n> Your files never leave your device.\n\n`code` and [a link](https://kaziabirdev.github.io/Mika-Tools/)';

export default function MarkdownToHtml() {
  const [input, setInput] = useState(SAMPLE);
  const html = useMemo(() => {
    if (!input.trim()) return '';
    const raw = marked.parse(input, { async: false }) as string;
    return DOMPurify.sanitize(raw);
  }, [input]);
  return (
    <TextIO input={input} onInput={setInput} output={html} sample={SAMPLE} mono
      inputLabel="Markdown" outputLabel="HTML (sanitized)" downloadName="output.html"
      stats="Rendered with marked, sanitized with DOMPurify — scripts and event handlers are stripped."
      below={html ? (
        <div className="panel">
          <span className="label">Live preview</span>
          <div className="prose max-w-none dark:prose-invert [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:text-2xl [&_h2]:font-bold [&_ul]:list-disc [&_ul]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_blockquote]:opacity-80 [&_code]:font-mono [&_a]:text-violet-600 [&_a]:underline"
            dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      ) : undefined} />
  );
}
