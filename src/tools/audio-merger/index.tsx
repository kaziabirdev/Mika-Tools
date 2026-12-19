import { useState } from 'react';
import { CalcError, num, NumField } from '../../components/calc';
import { bufferToWav, decodeAudioFile, downloadBlob, fmtTime } from '../../components/audiotool';
import { Dropzone } from '../../components/ui/primitives';

interface Item { buffer: AudioBuffer; name: string }

export default function AudioMerger() {
  const [items, setItems] = useState<Item[]>([]);
  const [gap, setGap] = useState('0');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async (files: File[]) => {
    setBusy(true); setError(null);
    try {
      const loaded: Item[] = [];
      for (const f of files) loaded.push({ buffer: await decodeAudioFile(f), name: f.name });
      setItems((prev) => [...prev, ...loaded]);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not decode a file.'); }
    finally { setBusy(false); }
  };

  const move = (i: number, dir: -1 | 1) => setItems((prev) => {
    const next = [...prev]; const j = i + dir;
    if (j < 0 || j >= next.length) return prev;
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  });

  const gapSec = num(gap);
  const total = items.reduce((s, i) => s + i.buffer.duration, 0) +
    (gapSec !== null && gapSec > 0 ? gapSec * Math.max(0, items.length - 1) : 0);

  const merge = async () => {
    if (items.length < 2) return;
    setBusy(true); setError(null);
    try {
      const sr = Math.max(...items.map((i) => i.buffer.sampleRate));
      const ch = Math.max(...items.map((i) => i.buffer.numberOfChannels));
      const frames = Math.ceil(total * sr);
      const off = new OfflineAudioContext(ch, frames, sr);
      let t = 0;
      for (const item of items) {
        const src = off.createBufferSource(); src.buffer = item.buffer;
        src.connect(off.destination); src.start(t);
        t += item.buffer.duration + (gapSec !== null && gapSec > 0 ? gapSec : 0);
      }
      const rendered = await off.startRendering();
      downloadBlob(bufferToWav(rendered), 'merged-audio.wav');
    } catch (e) { setError(e instanceof Error ? e.message : 'Merge failed.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone accept="audio/*" multiple onFiles={load} hint="Add two or more audio files — merged locally into one WAV." />
        <CalcError message={error} />
        {busy && <p className="text-sm opacity-70">Working…</p>}
        {items.length > 0 && (
          <ol className="space-y-2">
            {items.map((item, i) => (
              <li key={i} className="flex flex-wrap items-center gap-2 rounded-xl bg-neutral-100 px-4 py-2 text-sm dark:bg-neutral-800/60">
                <span className="font-semibold">{i + 1}.</span>
                <span className="min-w-0 flex-1 truncate">{item.name}</span>
                <span className="opacity-60">{fmtTime(item.buffer.duration)}</span>
                <button type="button" className="btn-secondary !px-2 !py-1" aria-label={`Move ${item.name} up`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                <button type="button" className="btn-secondary !px-2 !py-1" aria-label={`Move ${item.name} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</button>
                <button type="button" className="btn-secondary !px-2 !py-1" aria-label={`Remove ${item.name}`}
                  onClick={() => setItems(items.filter((_, j) => j !== i))}>Remove</button>
              </li>
            ))}
          </ol>
        )}
        <NumField label="Silence gap between files" value={gap} onChange={setGap} suffix="sec" min="0" />
        {items.length >= 2 && <p className="text-sm opacity-70">Merged length: {fmtTime(total)} — exported as 16-bit WAV at the highest input sample rate; mono files are up-mixed when others are stereo.</p>}
        <button type="button" className="btn-primary" disabled={items.length < 2 || busy} onClick={merge}>
          Merge {items.length} files &amp; download WAV
        </button>
      </div>
    </div>
  );
}
