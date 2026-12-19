import { useState } from 'react';
import { fmtDb, peakOf, toDb, transformChannels, useAudioFile } from '../../components/audioedit';
import { downloadBlob, encodeWav } from '../../components/audiotool';
import { Stat } from '../../components/devtool';

export default function AudioVolumeBooster() {
  const { audio, ui } = useAudioFile();
  const [db, setDb] = useState(6);
  const peak = audio ? peakOf(audio.buffer) : 0;
  const newPeakDb = toDb(peak) + db;
  const clipping = audio !== null && newPeakDb > 0;

  const normalize = () => { if (audio && peak > 0) setDb(Math.round((-1 - toDb(peak)) * 10) / 10); };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        {ui}
        {audio && (
          <>
            <label className="block">
              <span className="label">Gain: {db > 0 ? '+' : ''}{db.toFixed(1)} dB (×{Math.pow(10, db / 20).toFixed(2)})</span>
              <input aria-label="Gain in decibels" type="range" min={-20} max={24} step={0.5} value={db}
                onChange={(e) => setDb(Number(e.target.value))} className="w-full accent-violet-600" />
            </label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat label="Peak before" value={fmtDb(toDb(peak))} />
              <Stat label="Peak after" value={fmtDb(newPeakDb)} />
              <Stat label="Clipping" value={clipping ? 'Yes — will distort' : 'No'} />
            </div>
            {clipping && (
              <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                Warning: peak exceeds 0 dB, so loud parts will clip and distort in the exported WAV. Lower the gain or use Normalize.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-secondary" onClick={normalize}>Normalize to −1 dB peak</button>
              <button type="button" className="btn-primary" onClick={() => {
                const gain = Math.pow(10, db / 20);
                downloadBlob(encodeWav(transformChannels(audio.buffer, () => gain), audio.buffer.sampleRate),
                  audio.name.replace(/\.[^.]+$/, '') + '-boosted.wav');
              }}>Download boosted WAV</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
