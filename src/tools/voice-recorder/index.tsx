import { useEffect, useRef, useState } from 'react';
import { CalcError } from '../../components/calc';
import { downloadBlob, fmtTime, micErrorMessage } from '../../components/audiotool';

export default function VoiceRecorder() {
  const [state, setState] = useState<'idle'|'recording'|'done'>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [url, setUrl] = useState('');
  const [mime, setMime] = useState('');
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<number>(0);
  const supported = typeof window !== 'undefined' && 'MediaRecorder' in window && !!navigator.mediaDevices?.getUserMedia;

  useEffect(() => () => { window.clearInterval(timer.current); if (url) URL.revokeObjectURL(url); }, [url]);

  const start = async () => {
    setError(null);
    if (!supported) { setError('Recording (MediaRecorder + microphone) is not supported in this browser. Try Chrome, Edge, Firefox or Safari 14.1+.'); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', ''];
      const type = types.find((t) => !t || MediaRecorder.isTypeSupported(t)) ?? '';
      const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      chunks.current = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunks.current.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks.current, { type: rec.mimeType || 'audio/webm' });
        setMime(blob.type); setUrl(URL.createObjectURL(blob)); setState('done');
      };
      recRef.current = rec; rec.start(250);
      setElapsed(0); setState('recording');
      const t0 = Date.now();
      timer.current = window.setInterval(() => setElapsed((Date.now() - t0) / 1000), 100);
    } catch (e) { setError(micErrorMessage(e)); }
  };
  const stop = () => { window.clearInterval(timer.current); recRef.current?.stop(); };
  const ext = mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : 'webm';

  return (
    <div className="space-y-5">
      <div className="panel space-y-4 text-center">
        <p className="text-sm opacity-70">
          Records from your microphone locally — nothing is uploaded. Format depends on your browser
          (WebM/Opus in Chrome &amp; Firefox, MP4/AAC in Safari); WAV recording is not offered by browsers.
        </p>
        <p className="text-5xl font-bold tabular-nums" aria-label="Recording time">{fmtTime(elapsed)}</p>
        <div className="flex flex-wrap justify-center gap-3">
          {state !== 'recording'
            ? <button type="button" className="btn-primary" onClick={start}>● Start recording</button>
            : <button type="button" className="btn-primary" onClick={stop}>■ Stop</button>}
        </div>
        <CalcError message={error} />
        {state === 'done' && url && (
          <div className="space-y-3">
            <audio controls src={url} className="mx-auto w-full max-w-md" aria-label="Your recording" />
            <p className="text-sm opacity-70">Format: {mime || 'audio'} · length {fmtTime(elapsed)}</p>
            <button type="button" className="btn-primary"
              onClick={async () => downloadBlob(await (await fetch(url)).blob(), `recording.${ext}`)}>
              Download recording (.{ext})
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
