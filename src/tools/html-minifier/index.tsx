import { useEffect, useState } from 'react';
import { minify as terserMinify } from 'terser';
import { minify as cssoMinify } from 'csso';
import { TextIO, Toggle } from '../../components/texttool';
import { savings } from '../../components/devtool';

const SAMPLE = `<!DOCTYPE html>
<html lang="en">
  <head>
    <title>Mika Tools</title>
    <!-- page header -->
    <style>
      body { margin: 0px; font-family: sans-serif; }
    </style>
  </head>
  <body>
    <h1 class="title">  Hello   World  </h1>
    <p>Free browser tools.</p>
    <script>
      console.log("ready");
    </script>
  </body>
</html>`;

/**
 * Conservative HTML minification: comments and inter-tag whitespace are
 * removed, text whitespace is collapsed, and <pre>/<textarea> content is
 * preserved byte-for-byte. Inline JS/CSS go through Terser/csso.
 */
async function minifyHtml(html: string, inline: boolean): Promise<string> {
  const protectedBlocks: string[] = [];
  const protect = (block: string) => {
    protectedBlocks.push(block);
    return `\u0001${protectedBlocks.length - 1}\u0001`;
  };
  let work = html;
  // Preserve pre/textarea exactly.
  work = work.replace(/<(pre|textarea)\b[^>]*>[\s\S]*?<\/\1>/gi, (m) => protect(m));
  // Minify (or protect) script/style bodies.
  const jobs: Promise<void>[] = [];
  work = work.replace(/<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>/gi, (m, tag: string, attrs: string, body: string) => {
    if (!inline || !body.trim()) return protect(m);
    const idx = protectedBlocks.length;
    protectedBlocks.push(m);
    jobs.push((async () => {
      try {
        const min = tag.toLowerCase() === 'script'
          ? (await terserMinify(body)).code ?? body
          : cssoMinify(body).css;
        protectedBlocks[idx] = `<${tag}${attrs}>${min}</${tag}>`;
      } catch { /* keep original block on parse error */ }
    })());
    return `\u0001${idx}\u0001`;
  });
  await Promise.all(jobs);
  work = work
    .replace(/<!DOCTYPE[^>]*>/i, '<!doctype html>')
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, '')
    .replace(/\s+type="(?:text\/(?:javascript|css))"/gi, '')
    .replace(/>\s+</g, '><')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n\s*/g, '')
    .trim();
  return work.replace(/\u0001(\d+)\u0001/g, (_, i) => protectedBlocks[Number(i)]);
}

export default function HtmlMinifier() {
  const [input, setInput] = useState(SAMPLE);
  const [inline, setInline] = useState(true);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    if (!input.trim()) { setOutput(''); setError(''); return; }
    minifyHtml(input, inline)
      .then((r) => { if (live) { setOutput(r); setError(''); } })
      .catch((e) => { if (live) { setOutput(''); setError(e instanceof Error ? e.message : 'HTML parse error'); } });
    return () => { live = false; };
  }, [input, inline]);
  return (
    <TextIO input={input} onInput={setInput} output={output} sample={SAMPLE} mono error={error}
      inputLabel="HTML" outputLabel="Minified HTML" downloadName="index.min.html"
      stats={output ? savings(input.length, output.length) + ' — comments/whitespace removed, <pre> preserved, inline JS/CSS via Terser/csso, all bundled locally.' : undefined}
      options={<Toggle label="Also minify inline CSS & JS" checked={inline} onChange={setInline} />} />
  );
}
