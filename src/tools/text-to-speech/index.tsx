import { useEffect, useRef, useState } from 'react';
import { Eraser, Pause, Play, Sparkles, Square } from 'lucide-react';

const SAMPLE = 'Welcome to Mika Tools. Everything runs in your browser, so your text never leaves this device.';

export default function TextToSpeech() {
  const [input, setInput] = useState('');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState('');
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!supported) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', load);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const play = () => {
    if (!supported || !input.trim()) return;
    if (paused) {
      window.speechSynthesis.resume();
      setPaused(false);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(input);
    const voice = voices.find((v) => v.voiceURI === voiceURI);
    if (voice) u.voice = voice;
    u.rate = rate;
    u.pitch = pitch;
    u.onend = () => { setSpeaking(false); setPaused(false); };
    u.onerror = () => { setSpeaking(false); setPaused(false); };
    utteranceRef.current = u;
    window.speechSynthesis.speak(u);
    setSpeaking(true);
    setPaused(false);
  };

  const pause = () => {
    if (!supported) return;
    window.speechSynthesis.pause();
    setPaused(true);
  };

  const stop = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
  };

  if (!supported) {
    return (
      <div className="panel">
        <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
          Your browser does not support speech synthesis (text-to-speech), so this tool cannot
          play audio here. Try a recent Chrome, Edge, Safari or Firefox.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-1">
            <label htmlFor="tts-voice" className="label">Voice</label>
            <select
              id="tts-voice"
              className="input"
              value={voiceURI}
              onChange={(e) => setVoiceURI(e.target.value)}
            >
              <option value="">Browser default voice</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang}){v.default ? ' — default' : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tts-rate" className="label">Speed: {rate.toFixed(2)}×</label>
            <input id="tts-rate" type="range" min={0.5} max={2} step={0.05} value={rate}
              className="w-full" onChange={(e) => setRate(parseFloat(e.target.value))} />
          </div>
          <div>
            <label htmlFor="tts-pitch" className="label">Pitch: {pitch.toFixed(2)}</label>
            <input id="tts-pitch" type="range" min={0.5} max={2} step={0.05} value={pitch}
              className="w-full" onChange={(e) => setPitch(parseFloat(e.target.value))} />
          </div>
        </div>
        <p className="text-sm opacity-70">
          {voices.length > 0
            ? `${voices.length} voice${voices.length === 1 ? '' : 's'} available from your browser/device.`
            : 'Your browser has not reported any voices yet — playback will use its default voice if one exists.'}{' '}
          This is <strong>playback only</strong>: browsers do not let web pages record the spoken
          audio, so there is no MP3 download.
        </p>
      </div>
      <div className="panel">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="tts-input" className="label !mb-0">Text to speak</label>
          <span className="text-xs opacity-60">{input.length.toLocaleString()} characters</span>
        </div>
        <textarea
          id="tts-input"
          aria-label="Text to speak"
          className="input min-h-44 resize-y"
          placeholder="Type or paste text to hear it spoken…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn-primary" disabled={!input.trim() || (speaking && !paused)} onClick={play}>
            <Play className="h-4 w-4" /> {paused ? 'Resume' : 'Speak'}
          </button>
          <button type="button" className="btn-secondary" disabled={!speaking || paused} onClick={pause}>
            <Pause className="h-4 w-4" /> Pause
          </button>
          <button type="button" className="btn-secondary" disabled={!speaking} onClick={stop}>
            <Square className="h-4 w-4" /> Stop
          </button>
          <button type="button" className="btn-secondary" onClick={() => setInput(SAMPLE)}>
            <Sparkles className="h-4 w-4" /> Load Sample
          </button>
          <button type="button" className="btn-secondary" disabled={!input}
            onClick={() => { stop(); setInput(''); }}>
            <Eraser className="h-4 w-4" /> Clear
          </button>
        </div>
        <p className="mt-3 text-sm opacity-60" aria-live="polite">
          {speaking ? (paused ? 'Paused.' : 'Speaking…') : 'Ready.'}
        </p>
      </div>
    </div>
  );
}
