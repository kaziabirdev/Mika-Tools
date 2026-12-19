import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { pick, shuffle, GenerateButton } from './gen';

/* Shared data + shells for Batch 26 (generators & games). */

export interface Country { name: string; capital: string; flag: string; region: string }
export const COUNTRIES: Country[] = [
  ['Bangladesh','Dhaka','🇧🇩','Asia'],['India','New Delhi','🇮🇳','Asia'],['Pakistan','Islamabad','🇵🇰','Asia'],
  ['Nepal','Kathmandu','🇳🇵','Asia'],['Sri Lanka','Sri Jayawardenepura Kotte','🇱🇰','Asia'],['Bhutan','Thimphu','🇧🇹','Asia'],
  ['China','Beijing','🇨🇳','Asia'],['Japan','Tokyo','🇯🇵','Asia'],['South Korea','Seoul','🇰🇷','Asia'],
  ['Thailand','Bangkok','🇹🇭','Asia'],['Vietnam','Hanoi','🇻🇳','Asia'],['Indonesia','Jakarta','🇮🇩','Asia'],
  ['Malaysia','Kuala Lumpur','🇲🇾','Asia'],['Singapore','Singapore','🇸🇬','Asia'],['Philippines','Manila','🇵🇭','Asia'],
  ['Myanmar','Naypyidaw','🇲🇲','Asia'],['Cambodia','Phnom Penh','🇰🇭','Asia'],['Mongolia','Ulaanbaatar','🇲🇳','Asia'],
  ['Turkey','Ankara','🇹🇷','Asia'],['Saudi Arabia','Riyadh','🇸🇦','Asia'],['United Arab Emirates','Abu Dhabi','🇦🇪','Asia'],
  ['Qatar','Doha','🇶🇦','Asia'],['Iran','Tehran','🇮🇷','Asia'],['Iraq','Baghdad','🇮🇶','Asia'],
  ['United Kingdom','London','🇬🇧','Europe'],['France','Paris','🇫🇷','Europe'],['Germany','Berlin','🇩🇪','Europe'],
  ['Italy','Rome','🇮🇹','Europe'],['Spain','Madrid','🇪🇸','Europe'],['Portugal','Lisbon','🇵🇹','Europe'],
  ['Netherlands','Amsterdam','🇳🇱','Europe'],['Belgium','Brussels','🇧🇪','Europe'],['Switzerland','Bern','🇨🇭','Europe'],
  ['Austria','Vienna','🇦🇹','Europe'],['Poland','Warsaw','🇵🇱','Europe'],['Sweden','Stockholm','🇸🇪','Europe'],
  ['Norway','Oslo','🇳🇴','Europe'],['Denmark','Copenhagen','🇩🇰','Europe'],['Finland','Helsinki','🇫🇮','Europe'],
  ['Ireland','Dublin','🇮🇪','Europe'],['Greece','Athens','🇬🇷','Europe'],['Iceland','Reykjavik','🇮🇸','Europe'],
  ['Czechia','Prague','🇨🇿','Europe'],['Hungary','Budapest','🇭🇺','Europe'],['Romania','Bucharest','🇷🇴','Europe'],
  ['United States','Washington, D.C.','🇺🇸','Americas'],['Canada','Ottawa','🇨🇦','Americas'],['Mexico','Mexico City','🇲🇽','Americas'],
  ['Brazil','Brasília','🇧🇷','Americas'],['Argentina','Buenos Aires','🇦🇷','Americas'],['Chile','Santiago','🇨🇱','Americas'],
  ['Peru','Lima','🇵🇪','Americas'],['Colombia','Bogotá','🇨🇴','Americas'],['Cuba','Havana','🇨🇺','Americas'],
  ['Egypt','Cairo','🇪🇬','Africa'],['Nigeria','Abuja','🇳🇬','Africa'],['Kenya','Nairobi','🇰🇪','Africa'],
  ['Ethiopia','Addis Ababa','🇪🇹','Africa'],['South Africa','Pretoria','🇿🇦','Africa'],['Morocco','Rabat','🇲🇦','Africa'],
  ['Ghana','Accra','🇬🇭','Africa'],['Tanzania','Dodoma','🇹🇿','Africa'],['Algeria','Algiers','🇩🇿','Africa'],
  ['Australia','Canberra','🇦🇺','Oceania'],['New Zealand','Wellington','🇳🇿','Oceania'],['Fiji','Suva','🇫🇯','Oceania'],
  ['Papua New Guinea','Port Moresby','🇵🇬','Oceania'],
].map(([name, capital, flag, region]) => ({ name, capital, flag, region }));

export interface QuizQ { prompt: ReactNode; options: string[]; answer: string; explain?: string }

/** Multiple-choice quiz shell: score, streak, instant feedback, next question. */
export function QuizShell({ make, note, startLabel = 'Start quiz' }: {
  make: () => QuizQ; note?: string; startLabel?: string;
}) {
  const makeRef = useRef(make); makeRef.current = make;
  const [q, setQ] = useState<QuizQ | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [asked, setAsked] = useState(0);
  const [streak, setStreak] = useState(0);
  const next = useCallback(() => { setQ(makeRef.current()); setPicked(null); }, []);
  useEffect(() => { next(); }, [next]);
  if (!q) return null;
  const choose = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    setAsked((a) => a + 1);
    if (opt === q.answer) { setScore((s) => s + 1); setStreak((s) => s + 1); }
    else setStreak(0);
  };
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="flex flex-wrap gap-4 text-sm font-medium" aria-label="Quiz score">
          <span>Score: {score} / {asked}</span><span>Streak: {streak}</span>
        </div>
        <div className="text-lg font-semibold">{q.prompt}</div>
        <div className="grid gap-2 sm:grid-cols-2">
          {q.options.map((opt) => {
            const state = !picked ? '' : opt === q.answer
              ? ' !border-emerald-500 !bg-emerald-50 dark:!bg-emerald-900/30'
              : opt === picked ? ' !border-rose-500 !bg-rose-50 dark:!bg-rose-900/30' : ' opacity-60';
            return (
              <button key={opt} type="button" onClick={() => choose(opt)} disabled={!!picked}
                className={`chip justify-start !px-4 !py-3 text-left text-base${state}`}>{opt}</button>
            );
          })}
        </div>
        {picked && (
          <p className="text-base" role="status">
            {picked === q.answer ? '✅ Correct!' : `❌ Not quite — the answer is ${q.answer}.`}
            {q.explain ? ` ${q.explain}` : ''}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <GenerateButton onClick={next} label={picked ? 'Next question' : startLabel} />
          <button type="button" className="btn-ghost" onClick={() => { setScore(0); setAsked(0); setStreak(0); next(); }}>
            Reset score
          </button>
        </div>
        {note && <p className="text-sm opacity-70">{note}</p>}
      </div>
    </div>
  );
}

/** Pick a country plus 3 distinct distractors. */
export function countryQuestion(kind: 'capital' | 'flag'): QuizQ {
  const c = pick(COUNTRIES);
  const others = shuffle(COUNTRIES.filter((x) => x.name !== c.name)).slice(0, 3);
  if (kind === 'capital') {
    return {
      prompt: `What is the capital of ${c.flag} ${c.name}?`,
      options: shuffle([c.capital, ...others.map((o) => o.capital)]),
      answer: c.capital,
    };
  }
  return {
    prompt: (<span>Which country does this flag belong to? <span className="text-5xl align-middle" aria-label="flag emoji">{c.flag}</span></span>),
    options: shuffle([c.name, ...others.map((o) => o.name)]),
    answer: c.name,
    explain: `Its capital is ${c.capital}.`,
  };
}
