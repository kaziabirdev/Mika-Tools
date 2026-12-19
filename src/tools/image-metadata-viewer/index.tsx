import { useEffect, useState } from 'react';
import { ImageUpload, useLoadedImage } from '../../components/imagetool';
import { formatBytes } from '../../lib/utils';

interface Row { label: string; value: string }

/** Minimal, accurate JPEG EXIF reader (IFD0 + ExifIFD string/number tags). */
async function readExif(file: File): Promise<Row[]> {
  if (file.type !== 'image/jpeg') return [];
  const buf = new DataView(await file.arrayBuffer());
  if (buf.byteLength < 4 || buf.getUint16(0) !== 0xffd8) return [];
  let off = 2;
  while (off + 4 <= buf.byteLength) {
    const marker = buf.getUint16(off);
    const len = buf.getUint16(off + 2);
    if (marker === 0xffe1 && len > 8) {
      const sig = String.fromCharCode(...new Uint8Array(buf.buffer, off + 4, 4));
      if (sig === 'Exif') return parseTiff(buf, off + 10);
    }
    if ((marker & 0xff00) !== 0xff00) break;
    off += 2 + len;
  }
  return [];
}

function parseTiff(buf: DataView, tiff: number): Row[] {
  const rows: Row[] = [];
  try {
    const le = buf.getUint16(tiff) === 0x4949;
    const u16 = (o: number) => buf.getUint16(o, le);
    const u32 = (o: number) => buf.getUint32(o, le);
    const typeSize: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
    const readValue = (entry: number): string | number | null => {
      const type = u16(entry + 2), count = u32(entry + 4);
      const size = (typeSize[type] ?? 1) * count;
      const at = size <= 4 ? entry + 8 : tiff + u32(entry + 8);
      if (type === 2) {
        let s = '';
        for (let i = 0; i < count - 1 && at + i < buf.byteLength; i++) s += String.fromCharCode(buf.getUint8(at + i));
        return s.trim() || null;
      }
      if (type === 3) return u16(at);
      if (type === 4) return u32(at);
      if (type === 5) { const d = u32(at + 4); return d ? Math.round((u32(at) / d) * 1000) / 1000 : null; }
      if (type === 10) { const d = buf.getInt32(at + 4, le); return d ? Math.round((buf.getInt32(at, le) / d) * 100) / 100 : null; }
      return null;
    };
    const names: Record<number, string> = {
      0x010f: 'Camera make', 0x0110: 'Camera model', 0x0112: 'Orientation',
      0x0132: 'Modified (EXIF)', 0x013b: 'Artist', 0x010e: 'Description',
      0x9003: 'Date taken', 0x829a: 'Exposure time (s)', 0x829d: 'F-number',
      0x8827: 'ISO', 0x920a: 'Focal length (mm)', 0xa002: 'Pixel width (EXIF)',
      0xa003: 'Pixel height (EXIF)', 0x0100: 'Image width (EXIF)', 0x0101: 'Image height (EXIF)',
    };
    const walk = (ifdOff: number, depth: number) => {
      if (depth > 3 || tiff + ifdOff + 2 > buf.byteLength) return;
      const n = u16(tiff + ifdOff);
      for (let i = 0; i < n; i++) {
        const entry = tiff + ifdOff + 2 + i * 12;
        if (entry + 12 > buf.byteLength) break;
        const tag = u16(entry);
        if (tag === 0x8769) { walk(u32(entry + 8), depth + 1); continue; }
        const name = names[tag];
        if (name) {
          const v = readValue(entry);
          if (v !== null && v !== '') rows.push({ label: name, value: String(v) });
        }
      }
    };
    walk(u32(tiff + 4), 0);
  } catch { /* malformed EXIF — show basics only */ }
  return rows;
}

export default function ImageMetadataViewer() {
  const { data, error, load, loadSample } = useLoadedImage();
  const [exif, setExif] = useState<Row[]>([]);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setChecked(false); setExif([]);
    if (data) readExif(data.file).then((r) => { setExif(r); setChecked(true); }).catch(() => setChecked(true));
  }, [data]);

  const basics: Row[] = data ? [
    { label: 'File name', value: data.file.name },
    { label: 'Format (MIME)', value: data.file.type || 'unknown' },
    { label: 'Dimensions', value: `${data.width} × ${data.height} px` },
    { label: 'Aspect ratio', value: (data.width / data.height).toFixed(3) },
    { label: 'Megapixels', value: ((data.width * data.height) / 1e6).toFixed(2) + ' MP' },
    { label: 'File size', value: formatBytes(data.file.size) },
    { label: 'Last modified', value: new Date(data.file.lastModified).toLocaleString() },
  ] : [];

  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample} />
      {data && (
        <div className="panel space-y-4">
          <div className="flex justify-center overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800">
            <img src={URL.createObjectURL(data.file)} alt="" className="max-h-64 w-auto max-w-full" />
          </div>
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {[...basics, ...exif].map((r) => (
              <div key={r.label} className="flex justify-between gap-4 border-b border-neutral-100 py-1.5 text-sm dark:border-neutral-800">
                <dt className="opacity-60">{r.label}</dt>
                <dd className="text-right font-medium">{r.value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm opacity-60" aria-live="polite">
            {checked
              ? exif.length
                ? `Found ${exif.length} EXIF fields in this JPEG. GPS/location tags are intentionally not decoded or shown.`
                : data.file.type === 'image/jpeg'
                  ? 'No EXIF metadata found in this JPEG (it may have been stripped).'
                  : 'EXIF reading applies to JPEG photos; other formats show file basics above.'
              : 'Reading metadata…'}
          </p>
        </div>
      )}
    </div>
  );
}
