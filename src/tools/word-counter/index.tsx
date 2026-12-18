import { useMemo, useState } from 'react';
import {
  BookOpen, Eraser, FileText, Hash, Instagram, Mic, Search, Sparkles, Twitter,
} from 'lucide-react';
import { CopyButton, DownloadButton } from '../../components/ui/primitives';
import { downloadText } from '../../lib/utils';

const SAMPLE = `Good writing is clear writing. Clear writing helps readers understand your ideas quickly, and clear ideas are the ideas people remember.

When you write for the web, every word counts. Short sentences keep readers reading. Strong keywords help search engines understand your page, and helpful content keeps visitors on your page longer.

Count your words, check your keywords, and trim anything that does not earn its place. Good writing is rewriting — and great writing starts with knowing exactly what you have written.`;

const STOPWORDS = new Set(
  (
    'a about above after again against all am an and any are as at be because been before ' +
    'being below between both but by could did do does doing down during each few for from ' +
    'further had has have having he her here hers herself him himself his how i if in into is ' +
    'it its itself just me more most my myself no nor not now of off on once only or other ' +
    'our ours ourselves out over own same she should so some such than that the their theirs ' +
    'them themselves then there these they this those through to too under until up very was ' +
    'we were what when where which while who whom why will with would you your yours yourself ' +
    'yourselves also can cannot couldnt didnt doesnt dont get got im ive isnt lets thats ' +
    'theres whats wont wouldnt one two first'
  ).split(' '),
);

const WORD_RE = /[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu;

function formatDuration(words: number, wpm: number): string {
  if (words === 0) return '0 sec';
  const totalSeconds = Math.round((words / wpm) * 60);
  if (totalSeconds < 60) return `${totalSeconds} sec`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    return `${hours} hr ${minutes % 60} min`;
  }
  return seconds ? `${minutes} min ${seconds} sec` : `${minutes} min`;
}

interface Stats {
  words: number;
  chars: number;
  charsNoSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  uniqueWords: number;
  avgWordLength: number;
  longestWord: string;
  keywords: { word: string; count: number; density: number }[];
}

function analyze(text: string): Stats {
  const tokens = text.match(WORD_RE) ?? [];
  const words = tokens.length;
  const chars = [...text].length;
  const charsNoSpaces = [...text.replace(/\s/gu, '')].length;

  const sentences = text
    .split(/[.!?…]+/)
    .filter((s) => /[\p{L}\p{N}]/u.test(s)).length;
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim()).length;
  const lines = text === '' ? 0 : text.split('\n').length;

  const lowered = tokens.map((t) => t.toLowerCase());
  const uniqueWords = new Set(lowered).size;
  const totalWordChars = tokens.reduce((n, t) => n + [...t].length, 0);
  const longestWord = tokens.reduce(
    (best, t) => ([...t].length > [...best].length ? t : best),
    '',
  );

  const counts = new Map<string, number>();
  for (const token of lowered) {
    // Normalise possessives / hyphenated forms down to their head word.
    const word = token.replace(/['’]s$/, '').split(/['’\-]/)[0];
    if (!word || !/\p{L}/u.test(word) || STOPWORDS.has(word)) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  const keywords = [...counts.entries()]
    .map(([word, count]) => ({
      word,
      count,
      density: words ? (count / words) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
    .slice(0, 8);

  return {
    words,
    chars,
    charsNoSpaces,
    sentences,
    paragraphs,
    lines,
    uniqueWords,
    avgWordLength: words ? totalWordChars / words : 0,
    longestWord,
    keywords,
  };
}

const SOCIAL_LIMITS = [
  { id: 'x', label: 'X / Twitter post', limit: 280, icon: Twitter },
  { id: 'instagram', label: 'Instagram caption', limit: 2200, icon: Instagram },
  { id: 'meta', label: 'Meta description', limit: 160, icon: Search },
] as const;

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-800/50">
      <div className="text-2xl font-bold tabular-nums">{value}</div>
      <div className="text-xs font-semibold uppercase tracking-wide opacity-60">{label}</div>
      {sub && <div className="mt-0.5 text-xs opacity-60">{sub}</div>}
    </div>
  );
}

export default function WordCounter() {
  const [text, setText] = useState('');
  const stats = useMemo(() => analyze(text), [text]);
  const maxKeyword = stats.keywords[0]?.count ?? 0;

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="panel lg:col-span-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="wc-input" className="label !mb-0">Your text</label>
            <span className="text-xs opacity-60">
              {stats.words.toLocaleString()} words · {stats.chars.toLocaleString()} characters
            </span>
          </div>
          <textarea
            id="wc-input"
            className="input min-h-80 resize-y"
            placeholder="Type or paste your text here — counts, reading time, keyword density and social limits update live…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn-secondary" onClick={() => setText(SAMPLE)}>
              <Sparkles className="h-4 w-4" /> Load Sample
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={!text}
              onClick={() => setText('')}
            >
              <Eraser className="h-4 w-4" /> Clear
            </button>
            <CopyButton text={text} label="Copy text" />
            <DownloadButton
              label="Download .txt"
              disabled={!text}
              onClick={() => downloadText(text, 'word-counter-text.txt')}
            />
          </div>
        </div>

        <div className="space-y-5 lg:col-span-2">
          <div className="panel">
            <span className="label">Counts</span>
            <div className="grid grid-cols-2 gap-3">
              <StatCard label="Words" value={stats.words.toLocaleString()} />
              <StatCard label="Characters" value={stats.chars.toLocaleString()} sub="with spaces" />
              <StatCard
                label="Characters"
                value={stats.charsNoSpaces.toLocaleString()}
                sub="without spaces"
              />
              <StatCard label="Sentences" value={stats.sentences.toLocaleString()} />
              <StatCard label="Paragraphs" value={stats.paragraphs.toLocaleString()} />
              <StatCard label="Lines" value={stats.lines.toLocaleString()} />
              <StatCard label="Unique words" value={stats.uniqueWords.toLocaleString()} />
              <StatCard
                label="Avg. word length"
                value={stats.words ? stats.avgWordLength.toFixed(1) : '0'}
                sub={stats.longestWord ? `longest: “${stats.longestWord}”` : undefined}
              />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="flex items-center gap-3 rounded-xl bg-violet-500/10 px-4 py-3">
                <BookOpen className="h-6 w-6 shrink-0 text-violet-500" />
                <div>
                  <div className="font-bold">{formatDuration(stats.words, 200)}</div>
                  <div className="text-xs opacity-60">Reading time · 200 wpm</div>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-pink-500/10 px-4 py-3">
                <Mic className="h-6 w-6 shrink-0 text-pink-500" />
                <div>
                  <div className="font-bold">{formatDuration(stats.words, 130)}</div>
                  <div className="text-xs opacity-60">Speaking time · 130 wpm</div>
                </div>
              </div>
            </div>
          </div>

          <div className="panel">
            <span className="label">Social &amp; SEO limits</span>
            <div className="space-y-4">
              {SOCIAL_LIMITS.map(({ id, label, limit, icon: Icon }) => {
                const pct = Math.min(100, (stats.chars / limit) * 100);
                const over = stats.chars > limit;
                const near = !over && stats.chars >= limit * 0.9;
                return (
                  <div key={id}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Icon className="h-4 w-4 opacity-70" /> {label}
                      </span>
                      <span className={`tabular-nums ${over ? 'font-bold text-red-600 dark:text-red-400' : 'opacity-70'}`}>
                        {stats.chars.toLocaleString()} / {limit.toLocaleString()}
                        {over
                          ? ` · ${(stats.chars - limit).toLocaleString()} over`
                          : ` · ${(limit - stats.chars).toLocaleString()} left`}
                      </span>
                    </div>
                    <div
                      className="h-2.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800"
                      role="progressbar"
                      aria-label={label}
                      aria-valuenow={stats.chars}
                      aria-valuemin={0}
                      aria-valuemax={limit}
                    >
                      <div
                        className={`h-full rounded-full transition-all ${
                          over
                            ? 'bg-red-500'
                            : near
                              ? 'bg-amber-500'
                              : 'bg-gradient-to-r from-pink-500 to-violet-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="panel">
        <span className="label">
          <Hash className="mr-1 inline h-3.5 w-3.5" />
          Top keywords (density)
        </span>
        {stats.keywords.length === 0 ? (
          <p className="flex items-center gap-2 py-4 text-sm opacity-60">
            <FileText className="h-4 w-4 shrink-0" />
            {text
              ? 'No keywords found yet — common stopwords (the, and, of…) are ignored.'
              : 'Start typing or load the sample to see your most-used keywords and their density.'}
          </p>
        ) : (
          <>
            <ul className="space-y-2.5">
              {stats.keywords.map((k) => (
                <li key={k.word} className="flex items-center gap-3 text-sm">
                  <span className="w-32 shrink-0 truncate font-semibold" title={k.word}>
                    {k.word}
                  </span>
                  <span className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                    <span
                      className="block h-full rounded-full bg-gradient-to-r from-pink-500 to-violet-500 transition-all"
                      style={{ width: `${maxKeyword ? (k.count / maxKeyword) * 100 : 0}%` }}
                    />
                  </span>
                  <span className="w-28 shrink-0 text-right tabular-nums opacity-70">
                    {k.count}× · {k.density.toFixed(1)}%
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs opacity-60">
              Density is each keyword’s share of all {stats.words.toLocaleString()} words.
              Common stopwords are ignored.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
