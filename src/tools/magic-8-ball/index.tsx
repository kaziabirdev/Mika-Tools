import { useState } from 'react';
import { GenerateButton, pick } from '../../components/gen';
import { CopyButton } from '../../components/ui/primitives';
const ANSWERS = [
  'It is certain.','It is decidedly so.','Without a doubt.','Yes, definitely.',
  'You may rely on it.','As I see it, yes.','Most likely.','Outlook good.',
  'Yes.','Signs point to yes.','Reply hazy, try again.','Ask again later.',
  'Better not tell you now.','Cannot predict now.','Concentrate and ask again.',
  'Do not count on it.','My reply is no.','My sources say no.',
  'Outlook not so good.','Very doubtful.',
];
export default function Magic8Ball() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [shakes, setShakes] = useState(0);
  const shake = () => { setAnswer(pick(ANSWERS)); setShakes((s) => s + 1); };
  return (
    <div className="space-y-5">
      <div className="panel space-y-4 text-center">
        <div aria-hidden className="mx-auto flex h-44 w-44 items-center justify-center rounded-full bg-neutral-900 text-white shadow-xl dark:bg-black">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-indigo-700 px-3 text-center text-sm font-semibold">
            {answer || '8'}
          </div>
        </div>
        <label className="block text-left">
          <span className="label">Ask a yes-or-no question</span>
          <input aria-label="Your question" className="input w-full" value={question}
            placeholder="Will today be a good day?" onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') shake(); }} />
        </label>
        <div className="flex flex-wrap justify-center gap-2">
          <GenerateButton onClick={shake} label="Shake the ball" />
          {answer && <CopyButton text={`${question ? question + ' — ' : ''}${answer}`} label="Copy answer" />}
        </div>
        {answer && <p role="status" className="text-lg font-semibold">🎱 {answer}</p>}
        <p className="text-sm opacity-70">The classic 20 answers (10 positive, 5 neutral, 5 negative). For fun only — shakes so far: {shakes}.</p>
      </div>
    </div>
  );
}
