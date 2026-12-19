import { useMemo, useState } from 'react';
import { ResultPanel, Stat } from '../../components/calc';
import { TextIO } from '../../components/texttool';

const SAMPLE = 'A man, a plan, a canal: Panama';
export default function PalindromeChecker() {
  const [text, setText] = useState(SAMPLE);
  const r = useMemo(() => {
    const cleaned = text.toLowerCase().replace(/[^a-z0-9]/g, '');
    const reversed = [...cleaned].reverse().join('');
    return { cleaned, reversed, isPal: cleaned.length > 0 && cleaned === reversed,
      isNumber: /^[0-9]+$/.test(cleaned) };
  }, [text]);
  return (
    <div className="space-y-5">
      <TextIO input={text} onInput={setText} output={r.cleaned} sample={SAMPLE}
        inputLabel="Text or number" outputLabel="Cleaned (letters & digits only)"
        stats={r.cleaned ? `${r.cleaned.length} characters` : ''} />
      <ResultPanel copyText={r.isPal ? `"${text}" is a palindrome` : `"${text}" is not a palindrome`}>
        <Stat hero label={r.isNumber ? 'Number palindrome?' : 'Palindrome?'}
          value={r.cleaned ? (r.isPal ? 'Yes ✓' : 'No ✗') : 'Enter something'}
          sub={r.cleaned ? `Cleaned: ${r.cleaned} · Reversed: ${r.reversed}` : undefined} />
        <p className="text-sm opacity-70">Case, spaces and punctuation are ignored. Try “Racecar”, “Was it a car or a cat I saw?” or the number 12321.</p>
      </ResultPanel>
    </div>
  );
}
