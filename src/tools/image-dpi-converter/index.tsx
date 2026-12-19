import { useState } from 'react';
import { ImageUpload, useLoadedImage } from '../../components/imagetool';
import { Note, SelectField, TextField } from '../../components/batch29';
import { DownloadButton, useToast } from '../../components/ui/primitives';
import { baseName, canvasToBlob, downloadBlob } from '../../lib/utils';

// CRC-32 (PNG chunk checksum)
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function setPngDpi(input: Uint8Array, dpi: number): Uint8Array {
  const ppm = Math.round(dpi / 0.0254); // pixels per metre
  const phys = new Uint8Array(21);
  const dv = new DataView(phys.buffer);
  dv.setUint32(0, 9); phys.set([0x70, 0x48, 0x59, 0x73], 4); // "pHYs"
  dv.setUint32(8, ppm); dv.setUint32(12, ppm); phys[16] = 1; // unit = metre
  dv.setUint32(17, crc32(phys.subarray(4, 17)));
  // Walk chunks, drop any existing pHYs, insert new one after IHDR.
  const parts: Uint8Array[] = [input.subarray(0, 8)];
  let off = 8, inserted = false;
  while (off + 8 <= input.length) {
    const len = new DataView(input.buffer, input.byteOffset + off).getUint32(0);
    const type = String.fromCharCode(...input.subarray(off + 4, off + 8));
    const chunk = input.subarray(off, off + 12 + len);
    if (type !== 'pHYs') parts.push(chunk);
    if (type === 'IHDR' && !inserted) { parts.push(phys); inserted = true; }
    off += 12 + len;
    if (type === 'IEND') break;
  }
  const total = parts.reduce((a, p) => a + p.length, 0);
  const out = new Uint8Array(total);
  let pos = 0; for (const p of parts) { out.set(p, pos); pos += p.length; }
  return out;
}

export function setJpegDpi(input: Uint8Array, dpi: number): Uint8Array {
  // JFIF APP0: FF D8 | FF E0 len(2) "JFIF\0" ver(2) units(1) xden(2) yden(2) ...
  if (input[2] === 0xff && input[3] === 0xe0 && String.fromCharCode(...input.subarray(6, 11)) === 'JFIF\0') {
    const out = new Uint8Array(input);
    out[13] = 1; // units = dots per inch
    out[14] = dpi >> 8; out[15] = dpi & 0xff;
    out[16] = dpi >> 8; out[17] = dpi & 0xff;
    return out;
  }
  const seg = new Uint8Array([0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01,
    dpi >> 8, dpi & 0xff, dpi >> 8, dpi & 0xff, 0x00, 0x00]);
  const out = new Uint8Array(input.length + seg.length);
  out.set(input.subarray(0, 2), 0); out.set(seg, 2); out.set(input.subarray(2), 2 + seg.length);
  return out;
}

export function readDpi(bytes: Uint8Array): number | null {
  if (bytes[0] === 0x89 && bytes[1] === 0x50) { // PNG
    let off = 8;
    while (off + 8 <= bytes.length) {
      const len = new DataView(bytes.buffer, bytes.byteOffset + off).getUint32(0);
      const type = String.fromCharCode(...bytes.subarray(off + 4, off + 8));
      if (type === 'pHYs' && bytes[off + 16] === 1) {
        const ppm = new DataView(bytes.buffer, bytes.byteOffset + off + 8).getUint32(0);
        return Math.round(ppm * 0.0254);
      }
      off += 12 + len;
    }
    return null;
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[13] === 1) return (bytes[14] << 8) | bytes[15];
  return null;
}

export default function ImageDpiConverter() {
  const { data, error, load, loadSample } = useLoadedImage();
  const [preset, setPreset] = useState('300');
  const [custom, setCustom] = useState('300');
  const [status, setStatus] = useState('');
  const toast = useToast();
  const dpi = Math.max(1, Math.min(2400, Math.round(Number(preset === 'custom' ? custom : preset) || 300)));

  const download = async () => {
    if (!data) return;
    try {
      const src = new Uint8Array(await data.file.arrayBuffer());
      const isPng = src[0] === 0x89 && src[1] === 0x50;
      const isJpeg = src[0] === 0xff && src[1] === 0xd8;
      let out: Uint8Array; let ext: string;
      if (isPng) { out = setPngDpi(src, dpi); ext = 'png'; }
      else if (isJpeg) { out = setJpegDpi(src, dpi); ext = 'jpg'; }
      else {
        // Other formats: re-encode to PNG first, then stamp DPI.
        const c = document.createElement('canvas');
        c.width = data.width; c.height = data.height;
        c.getContext('2d')!.drawImage(data.img, 0, 0);
        const blob = await canvasToBlob(c, 'image/png');
        out = setPngDpi(new Uint8Array(await blob.arrayBuffer()), dpi); ext = 'png';
      }
      const verified = readDpi(out);
      downloadBlob(new Blob([out.buffer as ArrayBuffer], { type: ext === 'png' ? 'image/png' : 'image/jpeg' }),
        `${baseName(data.file.name)}-${dpi}dpi.${ext}`);
      setStatus(`Done — output verified at ${verified} DPI (${data.width} × ${data.height} px prints at ${(data.width / dpi).toFixed(2)} × ${(data.height / dpi).toFixed(2)} inches).`);
      toast('DPI updated');
    } catch { setStatus('Could not process that image.'); }
  };

  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample}
        hint="Drop a PNG or JPEG. Only the DPI metadata is rewritten — pixels are untouched, no recompression." />
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="Target DPI" value={preset} onChange={setPreset} options={[
            { value: '72', label: '72 DPI (screen)' }, { value: '96', label: '96 DPI' },
            { value: '150', label: '150 DPI' }, { value: '300', label: '300 DPI (print)' },
            { value: '600', label: '600 DPI' }, { value: 'custom', label: 'Custom…' },
          ]} />
          {preset === 'custom' && <TextField label="Custom DPI" value={custom} onChange={setCustom} />}
        </div>
        {data && <p className="text-sm">{data.width} × {data.height} px at {dpi} DPI = {(data.width / dpi).toFixed(2)} × {(data.height / dpi).toFixed(2)} inches printed.</p>}
        <DownloadButton label={`Download at ${dpi} DPI`} disabled={!data} onClick={download} />
        {status && <p className="text-sm font-medium">{status}</p>}
      </div>
      <Note>DPI is print metadata: changing it does not add detail or change pixel dimensions. PNG stores it in a pHYs chunk (pixels per metre), JPEG in the JFIF header — both are written exactly and read back for verification. Other formats are converted to PNG first.</Note>
    </div>
  );
}
