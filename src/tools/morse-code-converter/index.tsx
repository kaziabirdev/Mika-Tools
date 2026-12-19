import { useMemo, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { CalcError, ModeTabs, ResultPanel, Stat } from '../../components/calc';
import { CopyButton } from '../../components/ui/primitives';

const MORSE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....',
  '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--',
  '/': '-..-.', '(': '-.--.', ')': '-.--.-', '&': '.-...', ':': '---...',
  ';': '-.-.-.', '=': '-...-', '+': '.-.-.', '-': '-....-', '_': '..--.-',
  '"': '.-..-.', '$': '...-..-', '@': '.--.-.',
};
const REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE).map(([ch, code]) => [code, ch]),
);

export function textToMorse(text: string): { morse: string; unknown: string[] } {
  const unknown = new Set<string>();
  const words = text.toUpperCase().trim().split(/\s+/).filter(Boolean).map((word) =>
    [...word].map((ch) => {
      const code = MORSE[ch];
      if (!code) { unknown.add(ch); return '�'; }
      return code;
    }).join(' '),
  );
  return { morse: words.join(' / '), unknown: [...unknown] };
}

export function morseToText(morse: string): { text: string; unknown: string[] } {
  const unknown = new Set<string>();
  const words = morse.trim().split(/\s*\/\s*|\s{3,}/).filter(Boolean).map((word) =>
    word.trim().split(/\s+/).filter(Boolean).map((code) => {
      const ch = REVERSE[code];
      if (!ch) { unknown.add(code); return '�'; }
      return ch;
    }).join(''),
  );
  return { text: words.join(' '), unknown: [...unknown] };
}

export default function MorseCodeConverter() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [value, setValue] = useState('SOS');
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const timersRef = useRef<number[]>([]);

  const r = useMemo(() => {
    if (value.trim() === '') return { error: 'Enter some text or Morse code.' as string | null };
    if (mode === 'encode') {
      const { morse, unknown } = textToMorse(value);
      return {
        error: unknown.length ? `No Morse code for: ${unknown.join(' ')} (shown as �).` : null,
        result: morse, label: 'Morse code', morse,
      };
    }
    const { text, unknown } = morseToText(value);
    return {
      error: unknown.length ? `Unknown Morse sequence(s): ${unknown.join(' ')} (shown as �).` : null,
      result: text, label: 'Decoded text', morse: value.trim(),
    };
  }, [mode, value]);

  const stop = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    void ctxRef.current?.close();
    ctxRef.current = null;
    setPlaying(false);
  };

  const play = () => {
    if (playing) { stop(); return; }
    const morse = r.morse;
    if (!morse) return;
    const ctx = new AudioContext();
    ctxRef.current = ctx;
    const unit = 0.09; // 90 ms dot, standard 1:3:7 timing ratios
    let t = ctx.currentTime + 0.05;
    for (const ch of morse) {
      if (ch === '.' || ch === '-') {
        const dur = ch === '.' ? unit : unit * 3;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 600;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.25, t + 0.005);
        gain.gain.setValueAtTime(0.25, t + dur - 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + dur);
        t += dur + unit;
      } else if (ch === '/') {
        t += unit * 4; // word gap (7 units total with letter gap)
      } else if (ch === ' ') {
        t += unit * 2; // letter gap (3 units total)
      }
    }
    setPlaying(true);
    const ms = Math.max(0, (t - ctx.currentTime) * 1000);
    timersRef.current.push(window.setTimeout(stop, ms + 100));
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <ModeTabs value={mode} onChange={(m) => { setMode(m); setValue(m === 'encode' ? 'SOS' : '... --- ...'); }} options={[
          { value: 'encode', label: 'Text → Morse' },
          { value: 'decode', label: 'Morse → Text' },
        ]} />
        <label className="block">
          <span className="label">{mode === 'encode' ? 'Text' : 'Morse code (letters separated by spaces, words by /)'}</span>
          <textarea
            aria-label={mode === 'encode' ? 'Text' : 'Morse code'}
            value={value} onChange={(e) => setValue(e.target.value)} rows={3}
            className="input w-full font-mono" spellCheck={false}
          />
        </label>
      </div>
      {r.result !== undefined && (
        <ResultPanel copyText={r.result}>
          <Stat hero label={r.label!} value={r.result} />
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={play} className="chip flex items-center gap-2" aria-label={playing ? 'Stop playback' : 'Play Morse audio'}>
              {playing ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {playing ? 'Stop' : 'Play audio'}
            </button>
            <CopyButton text={r.result} label="Copy" />
          </div>
        </ResultPanel>
      )}
      <CalcError message={r.error} />
    </div>
  );
}
