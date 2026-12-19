import { useState } from 'react';
import { Chips } from '../../components/texttool';
import { GenShell, unique } from '../../components/fungen';
import { pick } from '../../components/gen';

const TEMPLATES: Record<string, ((k: string) => string)[]> = {
  general: [
    (k) => `${cap(k)}, done right.`, (k) => `Love ${k}? You are home.`,
    (k) => `${cap(k)} that works as hard as you do.`, (k) => `Think ${k}. Think us.`,
    (k) => `Your ${k}, our obsession.`, (k) => `${cap(k)} without the hassle.`,
    (k) => `Built for people who love ${k}.`, (k) => `${cap(k)}, simplified.`,
    (k) => `Where ${k} meets quality.`, (k) => `More ${k}. Less worry.`,
    (k) => `${cap(k)} you can count on.`, (k) => `The smarter way to ${k}.`,
    (k) => `${cap(k)} for every day, and the big days too.`, (k) => `Serious about ${k}.`,
    (k) => `${cap(k)} that feels personal.`, (k) => `Start with ${k}. Stay for everything else.`,
  ],
  food: [
    (k) => `Fresh ${k}, honest flavor.`, (k) => `${cap(k)} worth waking up for.`,
    (k) => `Taste the difference ${k} makes.`, (k) => `From our kitchen: ${k} done right.`,
    (k) => `${cap(k)} so good, it speaks for itself.`, (k) => `Real ${k}. Real flavor.`,
    (k) => `Your daily ${k}, made with care.`, (k) => `${cap(k)} that tastes like home.`,
    (k) => `Small batches. Big ${k}.`, (k) => `Come hungry. Leave happy. ${cap(k)} awaits.`,
  ],
  tech: [
    (k) => `${cap(k)} at the speed of thought.`, (k) => `Ship ${k} faster.`,
    (k) => `${cap(k)} without the boilerplate.`, (k) => `Your ${k}, automated.`,
    (k) => `Built by developers, for ${k}.`, (k) => `${cap(k)} that scales with you.`,
    (k) => `Less config. More ${k}.`, (k) => `${cap(k)}, minus the headaches.`,
    (k) => `The ${k} platform teams actually enjoy.`, (k) => `Deploy ${k}. Sleep well.`,
  ],
  fitness: [
    (k) => `Stronger every ${k}.`, (k) => `Your ${k}, your pace, your victory.`,
    (k) => `No shortcuts. Just ${k}.`, (k) => `${cap(k)} today, proud tomorrow.`,
    (k) => `Train ${k}. Live bold.`, (k) => `Sweat now, shine later — ${k} works.`,
    (k) => `Every rep counts. Every ${k} matters.`, (k) => `${cap(k)} is not a hobby, it is a habit.`,
    (k) => `Find your strong with ${k}.`, (k) => `One more ${k} than yesterday.`,
  ],
  beauty: [
    (k) => `Glow with ${k}.`, (k) => `${cap(k)} that loves your skin back.`,
    (k) => `Beauty begins with ${k}.`, (k) => `Your ${k}, your radiance.`,
    (k) => `Clean ${k}. Clear confidence.`, (k) => `${cap(k)} for skin that tells a happy story.`,
    (k) => `Less filter, more ${k}.`, (k) => `Nourish. Glow. Repeat. ${cap(k)}.`,
    (k) => `${cap(k)} inspired by nature, perfected by science.`, (k) => `Confidence, bottled as ${k}.`,
  ],
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function SloganGenerator() {
  const [keyword, setKeyword] = useState('coffee');
  const [industry, setIndustry] = useState('general');
  const k = keyword.trim().toLowerCase() || 'quality';
  return (
    <GenShell label="Generate slogans" downloadName="slogans.txt" rows defaultCount="8"
      note="Original slogan templates around your keyword — check trademark registers before using one commercially."
      controls={(
        <div className="space-y-4">
          <label className="block max-w-sm">
            <span className="label">Keyword / product</span>
            <input aria-label="Keyword" value={keyword} onChange={(e) => setKeyword(e.target.value)} className="input w-full" placeholder="e.g. coffee" />
          </label>
          <Chips label="Industry" value={industry} onChange={setIndustry} options={[
            { id: 'general', label: 'General' }, { id: 'food', label: 'Food & drink' }, { id: 'tech', label: 'Tech' },
            { id: 'fitness', label: 'Fitness' }, { id: 'beauty', label: 'Beauty' }]} />
        </div>
      )}
      generate={(n) => unique(n, () => pick(TEMPLATES[industry])(k))}
    />
  );
}
