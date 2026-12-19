import { useMemo, useState } from 'react';
import { BigCard, ScoreBar, btnRow, shuffle } from '../../components/edu';

const BUILTIN: [string, string][] = [
  ['abundant','existing in large quantities; plentiful'],['brave','ready to face danger or pain; courageous'],
  ['curious','eager to know or learn something'],['diligent','having care and effort in work or duties'],
  ['eloquent','fluent and persuasive in speaking or writing'],['fragile','easily broken or damaged'],
  ['generous','willing to give more than is usual'],['humble','not proud; modest'],
  ['immense','extremely large or great'],['jubilant','feeling great happiness and triumph'],
  ['keen','eager and enthusiastic; sharp'],['lucid','clear and easy to understand'],
  ['modest','not large in amount; humble about abilities'],['nimble','quick and light in movement'],
  ['obvious','easily seen or understood'],['precise','exact and accurate'],
  ['rapid','happening in a short time; fast'],['scarce','not enough; hard to find'],
  ['tranquil','calm and peaceful'],['vivid','bright and clear; producing strong images'],
  ['witty','clever and humorous'],['zealous','showing great energy for a cause'],
  ['ancient','very old; from long ago'],['brief','short in time or words'],
  ['cautious','careful to avoid danger or mistakes'],['distant','far away in space or time'],
  ['eager','wanting very much to do something'],['fierce','very strong, violent or intense'],
  ['gentle','mild and kind; not rough'],['honest','truthful and sincere'],
];
export default function VocabularyFlashcards() {
  const [custom, setCustom] = useState('');
  const customCards = useMemo(() => custom.split('\n').map((line) => {
    const [w, ...rest] = line.split(/[-:=]/); return [w?.trim(), rest.join('-').trim()] as [string, string];
  }).filter(([w, d]) => w && d), [custom]);
  const [deck, setDeck] = useState<[string, string][]>(() => shuffle(BUILTIN));
  const [idx, setIdx] = useState(0); const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0); const [seen, setSeen] = useState(0);
  const card = deck[idx % deck.length];
  const load = (cards: [string, string][]) => { setDeck(shuffle(cards)); setIdx(0); setFlipped(false); setKnown(0); setSeen(0); };
  const mark = (ok: boolean) => { setSeen((s) => s + 1); if (ok) setKnown((k) => k + 1); setIdx((i) => i + 1); setFlipped(false); };
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <p className="text-sm opacity-70">Card {(idx % deck.length) + 1} of {deck.length} — tap to flip.</p>
        <BigCard onClick={() => setFlipped((f) => !f)}>
          {!flipped
            ? <span className="text-4xl font-extrabold">{card[0]}</span>
            : (<><span className="text-2xl font-bold">{card[0]}</span><span className="max-w-md text-lg">{card[1]}</span></>)}
          <span className="text-sm opacity-60">{flipped ? 'Tap to see the word' : 'Tap to see the meaning'}</span>
        </BigCard>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ScoreBar correct={known} total={seen} />
          <div className={btnRow}>
            <button type="button" className="btn-secondary" onClick={() => mark(false)}>Still learning</button>
            <button type="button" className="btn-primary" onClick={() => mark(true)}>I knew it ✓</button>
            <button type="button" className="btn-secondary" onClick={() => load(BUILTIN)}>Shuffle built-in deck</button>
          </div>
        </div>
        <label className="block">
          <span className="label">Your own cards (one per line: word - meaning)</span>
          <textarea aria-label="Your own cards" value={custom} onChange={(e) => setCustom(e.target.value)} rows={3}
            className="input w-full" placeholder={'serendipity - finding something good by chance'} />
        </label>
        {customCards.length > 0 && (
          <button type="button" className="btn-secondary" onClick={() => load(customCards)}>Study my {customCards.length} cards</button>
        )}
      </div>
    </div>
  );
}
