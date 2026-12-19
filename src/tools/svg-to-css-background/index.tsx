import { useMemo, useState } from 'react';
import { AreaField, Note, OutputPanel, SelectField, TextField, num } from '../../components/batch29';

const SAMPLE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2"><path d="M12 21s-7-4.6-9.5-9C.9 8.9 2.6 5 6.2 5c2.2 0 3.7 1.2 5.8 3.4C14.1 6.2 15.6 5 17.8 5c3.6 0 5.3 3.9 3.7 7C19 16.4 12 21 12 21z"/></svg>';

export default function SvgToCssBackground() {
  const [input, setInput] = useState(SAMPLE);
  const [size, setSize] = useState('48');
  const [repeat, setRepeat] = useState('no-repeat');
  const [selector, setSelector] = useState('.icon');

  const { css, uri, error } = useMemo(() => {
    const svg = input.trim();
    if (!/<svg[\s>]/i.test(svg)) return { css: '', uri: '', error: 'Paste valid SVG markup first.' };
    const encoded = encodeURIComponent(svg)
      .replace(/'/g, '%27').replace(/"/g, '%22');
    const uri = `data:image/svg+xml,${encoded}`;
    const px = Math.max(1, num(size, 48));
    const css = `${selector || '.icon'} {\n  background-image: url("${uri}");\n  background-repeat: ${repeat};\n  background-position: center;\n  background-size: ${px}px ${px}px;\n  width: ${px}px;\n  height: ${px}px;\n}\n`;
    return { css, uri, error: '' };
  }, [input, size, repeat, selector]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <AreaField label="SVG markup" value={input} onChange={setInput} rows={6} mono />
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label="CSS selector" value={selector} onChange={setSelector} />
          <TextField label="Size (px)" value={size} onChange={setSize} />
          <SelectField label="Repeat" value={repeat} onChange={setRepeat} options={[
            { value: 'no-repeat', label: 'No repeat' }, { value: 'repeat', label: 'Tile both ways' },
            { value: 'repeat-x', label: 'Tile horizontally' }, { value: 'repeat-y', label: 'Tile vertically' },
          ]} />
        </div>
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        {uri && (
          <div className="flex items-center gap-4">
            <div aria-label="Background preview" className="h-24 w-24 rounded-xl border border-neutral-200 dark:border-neutral-700"
              style={{ backgroundImage: `url("${uri}")`, backgroundRepeat: repeat, backgroundPosition: 'center', backgroundSize: `${Math.max(1, num(size, 48))}px` }} />
            <p className="text-sm opacity-70">Live preview at {Math.max(1, num(size, 48))}px. The SVG is URL-encoded into a data URI — no extra file or request needed.</p>
          </div>
        )}
      </div>
      <OutputPanel label="CSS background code" value={css} downloadName="svg-background.css" />
      <Note>Keep the SVG small for data URIs (icons and patterns are ideal). Colors inside the SVG are baked in — use currentColor tricks only in inline SVG, not CSS backgrounds.</Note>
    </div>
  );
}
