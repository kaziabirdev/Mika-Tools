import { useState } from 'react';
import { CodeOutput, ColorField, SliderField, Stage } from '../../components/csstool';

export default function CssTransformGenerator() {
  const [rotate, setRotate] = useState(15);
  const [scaleX, setScaleX] = useState(1.1);
  const [scaleY, setScaleY] = useState(1);
  const [skewX, setSkewX] = useState(0);
  const [skewY, setSkewY] = useState(0);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);
  const [color, setColor] = useState('#22c55e');

  const parts: string[] = [];
  if (tx !== 0 || ty !== 0) parts.push(`translate(${tx}px, ${ty}px)`);
  if (rotate !== 0) parts.push(`rotate(${rotate}deg)`);
  if (scaleX !== 1 || scaleY !== 1) parts.push(`scale(${scaleX}, ${scaleY})`);
  if (skewX !== 0) parts.push(`skewX(${skewX}deg)`);
  if (skewY !== 0) parts.push(`skewY(${skewY}deg)`);
  const value = parts.length ? parts.join(' ') : 'none';
  const css = `transform: ${value};`;

  return (
    <div className="space-y-5">
      <Stage className="min-h-64">
        <div className="flex h-32 w-44 items-center justify-center rounded-2xl font-bold text-white transition-transform"
          style={{ backgroundColor: color, transform: value }}>
          Mika
        </div>
      </Stage>
      <div className="grid gap-5 sm:grid-cols-2">
        <SliderField label="Rotate" value={rotate} min={-180} max={180} unit="°" onChange={setRotate} />
        <SliderField label="Scale X" value={scaleX} min={0.2} max={2} step={0.05} unit="×" onChange={setScaleX} />
        <SliderField label="Scale Y" value={scaleY} min={0.2} max={2} step={0.05} unit="×" onChange={setScaleY} />
        <SliderField label="Skew X" value={skewX} min={-60} max={60} unit="°" onChange={setSkewX} />
        <SliderField label="Skew Y" value={skewY} min={-60} max={60} unit="°" onChange={setSkewY} />
        <SliderField label="Translate X" value={tx} min={-120} max={120} unit="px" onChange={setTx} />
        <SliderField label="Translate Y" value={ty} min={-80} max={80} unit="px" onChange={setTy} />
        <ColorField label="Preview color" value={color} onChange={setColor} />
      </div>
      <p className="text-sm opacity-60">Functions apply right-to-left in CSS; order here is translate → rotate → scale → skew.</p>
      <CodeOutput css={css} />
    </div>
  );
}
