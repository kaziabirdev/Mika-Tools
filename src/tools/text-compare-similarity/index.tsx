import { useMemo, useState } from 'react';
import { Stat } from '../../components/calc';
import { Toggle } from '../../components/texttool';

const SAMPLE_A = 'the quick brown fox';
const SAMPLE_B = 'the quick red fox jumps';

function tokens(text: string): string[] {
  return text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

export default function TextCompareSimilarity() {
  const [a, setA] = useState(SAMPLE_A);
  const [b, setB] = useState(SAMPLE_B);
  const [useBigrams, setUseBigrams] = useState(false);

  const r = useMemo(() => {
    const grams = (t: string[]) =>
      useBigrams ? t.slice(0, -1).map((w, i) => w + ' ' + t[i + 1]) : t;
    const ta = grams(tokens(a));
    const tb = grams(tokens(b));
    const setA = new Set(ta);
    const setB = new Set(tb);
    const shared = [...setA].filter((w) => setB.has(w));
    const union = new Set([...setA, ...setB]).size;
    const jaccard = union ? shared.length / union : 0;
    const freq = (t: string[]) => {
      const m = new Map<string, number>();
      for (const w of t) m.set(w, (m.get(w) ?? 0) + 1);
      return m;
    };
    const fa = freq(ta);
    const fb = freq(tb);
    let dot = 0;
    for (const [w, c] of fa) dot += c * (fb.get(w) ?? 0);
    const norm = (m: Map<string, number>) =>
      Math.sqrt([...m.values()].reduce((s, c) => s + c * c, 0));
    const cosine = norm(fa) && norm(fb) ? dot / (norm(fa) * norm(fb)) : 0;
    const dice = setA.size + setB.size ? (2 * shared.length) / (setA.size + setB.size) : 0;
    return {
      jaccard, cosine, dice, shared,
      onlyA: [...setA].filter((w) => !setB.has(w)),
      onlyB: [...setB].filter((w) => !setA.has(w)),
      wordsA: tokens(a).length, wordsB: tokens(b).length,
    };
  }, [a, b, useBigrams]);

  const pct = (n: number) => (n * 100).toFixed(1) + '%';

  return (
    <div className="space-y-5">
      <div className="panel">
        <Toggle label="Compare word pairs (bigrams) instead of single words"
          checked={useBigrams} onChange={setUseBigrams} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="panel">
          <label htmlFor="sim-a" className="label">Text A ({r.wordsA} words)</label>
          <textarea id="sim-a" aria-label="Text A" className="input min-h-40 resize-y"
            value={a} onChange={(e) => setA(e.target.value)} />
        </div>
        <div className="panel">
          <label htmlFor="sim-b" className="label">Text B ({r.wordsB} words)</label>
          <textarea id="sim-b" aria-label="Text B" className="input min-h-40 resize-y"
            value={b} onChange={(e) => setB(e.target.value)} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat hero label="Jaccard similarity" value={pct(r.jaccard)}
          sub="Shared unique words ÷ all unique words" />
        <Stat label="Cosine similarity" value={pct(r.cosine)}
          sub="Word-frequency vectors, order ignored" />
        <Stat label="Dice coefficient" value={pct(r.dice)}
          sub="2 × shared ÷ (unique A + unique B)" />
      </div>
      <div className="panel space-y-2 text-sm">
        <p><strong>Shared ({r.shared.length}):</strong> {r.shared.join(', ') || '—'}</p>
        <p><strong>Only in A ({r.onlyA.length}):</strong> {r.onlyA.join(', ') || '—'}</p>
        <p><strong>Only in B ({r.onlyB.length}):</strong> {r.onlyB.join(', ') || '—'}</p>
        <p className="opacity-70">
          These are exact word-overlap measures (case-insensitive, punctuation ignored). They do not
          understand meaning — synonyms count as different words. For line-by-line differences use
          the Diff Checker.
        </p>
      </div>
    </div>
  );
}
