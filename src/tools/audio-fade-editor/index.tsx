import { useState } from 'react';
import { CalcError, grid2, num, NumField } from '../../components/calc';
import { transformChannels, useAudioFile } from '../../components/audioedit';
import { downloadBlob, encodeWav } from '../../components/audiotool';
import { Chips } from '../../components/texttool';

export default function AudioFadeEditor() {
  const { audio, ui } = useAudioFile();
  const [fadeIn, setFadeIn] = useState('2');
  const [fadeOut, setFadeOut] = useState('3');
  const [curve, setCurve] = useState<'linear' | 'equal'>('equal');
  const fi = num(fadeIn), fo = num(fadeOut);
  const dur = audio?.buffer.duration ?? 0;
  const valid = audio !== null && fi !== null && fo !== null && fi >= 0 && fo >= 0 && fi + fo <= dur;

  const gainAt = (t: number) => {
    let g = 1;
    if (fi !== null && fi > 0 && t < fi) g = Math.min(g, curve === 'linear' ? t / fi : Math.sin((t / fi) * Math.PI / 2));
    if (fo !== null && fo > 0 && t > dur - fo) {
      const x = Math.max(0, (dur - t) / fo);
      g = Math.min(g, curve === 'linear' ? x : Math.sin(x * Math.PI / 2));
    }
    return g;
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        {ui}
        {audio && (
          <>
            <div className={grid2}>
              <NumField label="Fade in" value={fadeIn} onChange={setFadeIn} suffix="sec" min="0" />
              <NumField label="Fade out" value={fadeOut} onChange={setFadeOut} suffix="sec" min="0" />
            </div>
            <Chips label="Fade curve" value={curve} onChange={setCurve} options={[
              { id: 'equal', label: 'Equal-power (smooth)' },
              { id: 'linear', label: 'Linear' },
            ]} />
            {!valid && <CalcError message={`Fade in + fade out must fit inside the ${dur.toFixed(1)}s file.`} />}
            <button type="button" className="btn-primary" disabled={!valid} onClick={() => audio &&
              downloadBlob(encodeWav(transformChannels(audio.buffer, gainAt), audio.buffer.sampleRate),
                audio.name.replace(/\.[^.]+$/, '') + '-faded.wav')}>
              Download faded WAV
            </button>
          </>
        )}
      </div>
    </div>
  );
}
