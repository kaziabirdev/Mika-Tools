import { useState } from 'react';
import { CalcError, fmtTrim, grid2, num, NumField } from '../../components/calc';
import { Stat } from '../../components/devtool';

export default function ViewportUnit() {
  const [vw, setVw] = useState('1440');
  const [vh, setVh] = useState('900');
  const [px, setPx] = useState('72');
  const W = num(vw), H = num(vh), P = num(px);
  const valid = W !== null && H !== null && P !== null && W > 0 && H > 0 && P >= 0;

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid2}>
          <NumField label="Viewport width" value={vw} onChange={setVw} suffix="px" min="1" />
          <NumField label="Viewport height" value={vh} onChange={setVh} suffix="px" min="1" />
        </div>
        <NumField label="Length to convert" value={px} onChange={setPx} suffix="px" min="0" />
        {!valid && <CalcError message="Enter a viewport larger than 0 and a length of 0 or more." />}
        {valid && (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="In vw" value={`${fmtTrim((P! / W!) * 100)}vw`} />
              <Stat label="In vh" value={`${fmtTrim((P! / H!) * 100)}vh`} />
              <Stat label="In vmin" value={`${fmtTrim((P! / Math.min(W!, H!)) * 100)}vmin`} />
              <Stat label="In vmax" value={`${fmtTrim((P! / Math.max(W!, H!)) * 100)}vmax`} />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="1vw equals" value={`${fmtTrim(W! / 100)}px`} />
              <Stat label="1vh equals" value={`${fmtTrim(H! / 100)}px`} />
              <Stat label="50vw equals" value={`${fmtTrim(W! / 2)}px`} />
              <Stat label="100vh equals" value={`${fmtTrim(H!)}px`} />
            </div>
            <p className="text-sm opacity-70">
              CSS: <code className="font-mono">width: {fmtTrim((P! / W!) * 100)}vw; height: {fmtTrim((P! / H!) * 100)}vh;</code> —
              on mobile browsers the visible height changes with the URL bar; prefer svh/dvh units there.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
