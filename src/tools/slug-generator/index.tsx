import { useMemo, useState } from 'react';
import { Chips, TextIO, Toggle } from '../../components/texttool';

const SAMPLE = 'Héllo Wörld! My First Blog Post (2026) — Café & Crème brûlée';

const EXTRA: Record<string, string> = {
  æ: 'ae', Æ: 'AE', ø: 'o', Ø: 'O', ß: 'ss', đ: 'd', Đ: 'D', ł: 'l', Ł: 'L',
  þ: 'th', Þ: 'TH', ð: 'd', Ð: 'D', œ: 'oe', Œ: 'OE', å: 'a', Å: 'A',
};

export function slugify(text: string, separator: string, lowercase: boolean): string {
  const mapped = [...text].map((c) => EXTRA[c] ?? c).join('');
  const ascii = mapped.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const words = ascii.replace(/[^a-zA-Z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
  const joined = words.join(separator);
  return lowercase ? joined.toLowerCase() : joined;
}

export default function SlugGenerator() {
  const [input, setInput] = useState('');
  const [separator, setSeparator] = useState<'-' | '_'>('-');
  const [lowercase, setLowercase] = useState(true);
  const [maxLength, setMaxLength] = useState('');

  const output = useMemo(() => {
    let slug = slugify(input, separator, lowercase);
    const max = parseInt(maxLength, 10);
    if (Number.isFinite(max) && max > 0 && slug.length > max) {
      slug = slug.slice(0, max);
      const cut = slug.lastIndexOf(separator);
      if (cut > 0) slug = slug.slice(0, cut);
    }
    return slug;
  }, [input, separator, lowercase, maxLength]);

  return (
    <TextIO
      input={input}
      onInput={setInput}
      output={output}
      sample={SAMPLE}
      inputLabel="Title or text"
      outputLabel="URL slug"
      placeholder="e.g. My Awesome Blog Post Title!"
      outputPlaceholder="my-awesome-blog-post-title"
      downloadName="slug.txt"
      mono
      stats={output ? `${output.length} characters · ${output.split(separator).length} words` : undefined}
      options={
        <div className="flex flex-wrap items-end gap-6">
          <Chips
            label="Separator"
            value={separator}
            onChange={setSeparator}
            options={[
              { id: '-', label: 'Hyphen -' },
              { id: '_', label: 'Underscore _' },
            ]}
          />
          <Toggle label="Lowercase" checked={lowercase} onChange={setLowercase} />
          <div>
            <label htmlFor="slug-max" className="label">Max length (optional)</label>
            <input
              id="slug-max"
              type="number"
              min={1}
              className="input w-32"
              placeholder="No limit"
              value={maxLength}
              onChange={(e) => setMaxLength(e.target.value)}
            />
          </div>
          <p className="w-full text-sm opacity-60">
            Accented letters are transliterated (é → e, æ → ae, ß → ss). Characters that have no
            Latin equivalent are dropped — check the result for non-Latin titles.
          </p>
        </div>
      }
    />
  );
}
