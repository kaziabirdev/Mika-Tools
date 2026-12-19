import { useMemo, useState } from 'react';
import { ErrorBox, Field, Stat } from '../../components/devtool';
import { RefTool, type RefEntry } from '../../components/reftool';

const ENTRIES: RefEntry[] = [
  { title: 'Any character', code: '.', desc: 'Any char except newline (s flag: including newline).', group: 'Basics' },
  { title: 'Digit / non-digit', code: '\\d  \\D', desc: '0-9 and its negation.', group: 'Classes' },
  { title: 'Word character', code: '\\w  \\W', desc: '[A-Za-z0-9_] and negation.', group: 'Classes' },
  { title: 'Whitespace', code: '\\s  \\S', desc: 'Space, tab, newline… and negation.', group: 'Classes' },
  { title: 'Character class', code: '[a-z0-9_]  [^abc]', desc: 'One of the set; ^ negates.', group: 'Classes' },
  { title: 'Start / end anchor', code: '^start  end$', desc: 'Line/string boundaries (m flag: per line).', group: 'Anchors' },
  { title: 'Word boundary', code: '\\bword\\b', desc: 'Between word and non-word characters.', group: 'Anchors' },
  { title: 'Zero or more / one or more', code: 'a*  a+', desc: 'Greedy repetition.', group: 'Quantifiers' },
  { title: 'Optional', code: 'colou?r', desc: 'Previous token 0 or 1 times.', group: 'Quantifiers' },
  { title: 'Exact / range count', code: 'a{3}  a{2,5}  a{2,}', desc: 'Bounded repetition.', group: 'Quantifiers' },
  { title: 'Lazy quantifier', code: '<.+?>', desc: 'As few as possible (shortest match).', group: 'Quantifiers' },
  { title: 'Capturing group', code: '(ab)+', desc: 'Group and capture for $1 / backreference.', group: 'Groups' },
  { title: 'Non-capturing group', code: '(?:ab)+', desc: 'Group without capturing.', group: 'Groups' },
  { title: 'Named group', code: '(?<year>\\d{4})', desc: 'Capture as match.groups.year (JS).', group: 'Groups' },
  { title: 'Alternation', code: 'cat|dog', desc: 'Either alternative.', group: 'Groups' },
  { title: 'Backreference', code: '(\\w+) \\1', desc: 'Same text as group 1 (doubled word).', group: 'Groups' },
  { title: 'Lookahead', code: '\\d+(?=px)', desc: 'Digits only when followed by px.', group: 'Lookaround' },
  { title: 'Negative lookahead', code: 'q(?!u)', desc: 'q not followed by u.', group: 'Lookaround' },
  { title: 'Lookbehind', code: '(?<=\\$)\\d+', desc: 'Digits preceded by $.', group: 'Lookaround' },
  { title: 'Flags', code: 'g i m s u y', desc: 'Global, case-insensitive, multiline, dotAll, unicode, sticky.', group: 'Basics' },
  { title: 'Email (practical)', code: '[\\w.+-]+@[\\w-]+\\.[\\w.]+', desc: 'Good-enough email shape; full RFC is impractical.', group: 'Recipes' },
  { title: 'URL', code: 'https?://[^\\s]+', desc: 'http/https URL up to whitespace.', group: 'Recipes' },
  { title: 'Hex colour', code: '#[0-9a-fA-F]{6}\\b', desc: 'Six-digit hex colour.', group: 'Recipes' },
  { title: 'ISO date', code: '\\d{4}-\\d{2}-\\d{2}', desc: 'YYYY-MM-DD shape (validate ranges separately).', group: 'Recipes' },
];

export default function RegexCheatsheet() {
  const [pattern, setPattern] = useState('\\b\\w+@\\w+\\.\\w+\\b');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState('Mail me at kazi@example.com or support@mika.tools today.');
  const { matches, error } = useMemo(() => {
    try {
      const re = new RegExp(pattern, flags.includes('g') ? flags : flags + 'g');
      return { matches: Array.from(text.matchAll(re)).map((m) => m[0]), error: '' };
    } catch (e) {
      return { matches: [] as string[], error: 'Invalid regex: ' + (e instanceof Error ? e.message : '') };
    }
  }, [pattern, flags, text]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
          <Field label="Try a pattern">
            <input aria-label="Pattern" className="input w-full font-mono" value={pattern} onChange={(e) => setPattern(e.target.value)} />
          </Field>
          <Field label="Flags">
            <input aria-label="Flags" className="input w-full font-mono" value={flags} onChange={(e) => setFlags(e.target.value.replace(/[^gimsuy]/g, ''))} />
          </Field>
        </div>
        <Field label="Test text">
          <textarea aria-label="Test text" className="input min-h-24 resize-y" value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
        <ErrorBox message={error} />
        {!error && (
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Matches" value={matches.length} />
            <Stat label="Matched text" value={matches.join('  ·  ') || '—'} />
          </div>
        )}
      </div>
      <RefTool entries={ENTRIES} placeholder="Search regex syntax — e.g. lookahead, digit, lazy…" />
    </div>
  );
}
