import { useEffect, useRef, useState } from 'react';
import { ImageUpload, useLoadedImage, type OutFormat } from '../../components/imagetool';
import { Note, SelectField } from '../../components/batch29';
import { DownloadButton, useToast } from '../../components/ui/primitives';
import { baseName, canvasToBlob, downloadBlob, formatBytes } from '../../lib/utils';

export default function ImageExifRemover() {
  const { data, error, load, loadSample } = useLoadedImage();
  const [format, setFormat] = useState<OutFormat>('image/jpeg');
  const [outSize, setOutSize] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const toast = useToast();

  useEffect(() => {
    if (!data || !canvasRef.current) return;
    const c = canvasRef.current;
    c.width = data.width; c.height = data.height;
    const ctx = c.getContext('2d')!;
    if (format === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height); }
    ctx.drawImage(data.img, 0, 0);
    canvasToBlob(c, format, format === 'image/png' ? undefined : 0.92)
      .then((b) => setOutSize(b.size)).catch(() => setOutSize(0));
  }, [data, format]);

  const download = async () => {
    if (!data || !canvasRef.current) return;
    const blob = await canvasToBlob(canvasRef.current, format, format === 'image/png' ? undefined : 0.92);
    const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
    downloadBlob(blob, `${baseName(data.file.name)}-clean.${ext}`);
    toast('Clean image downloaded — metadata stripped');
  };

  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample}
        hint="Drop a photo. It is decoded and re-encoded from pixels only, so EXIF, GPS, camera and timestamp metadata cannot survive." />
      <div className="panel space-y-4">
        <SelectField label="Output format" value={format} onChange={(v) => setFormat(v as OutFormat)} options={[
          { value: 'image/jpeg', label: 'JPEG (best for photos)' },
          { value: 'image/png', label: 'PNG (lossless)' },
          { value: 'image/webp', label: 'WebP' },
        ]} />
        {data && (
          <p className="text-sm">
            {data.width} × {data.height} px · original {formatBytes(data.file.size)}
            {outSize > 0 && <> → clean copy {formatBytes(outSize)}</>}
            <br /><strong>EXIF, GPS location, camera model and timestamps are removed</strong> by re-encoding.
          </p>
        )}
        <DownloadButton label="Download clean image" disabled={!data} onClick={download} />
      </div>
      {data && (
        <div className="panel flex justify-center overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800">
          <canvas ref={canvasRef} aria-label="Clean image preview" className="h-auto max-h-[520px] w-auto max-w-full" />
        </div>
      )}
      <Note>How it works: the browser draws only the pixels onto a canvas and encodes a brand-new file. Metadata blocks are never copied, unlike a rename. Note JPEG re-encoding slightly recompresses; choose PNG for a lossless clean copy. Animated images become a single still frame.</Note>
    </div>
  );
}
