import { useEffect, useMemo, useState } from 'react';
import { CopyButton } from '../../components/ui/primitives';
import { ImageUpload, useLoadedImage } from '../../components/imagetool';
import { downloadText, formatBytes } from '../../lib/utils';

export default function ImageToBase64() {
  const { data, error, load, loadSample } = useLoadedImage();
  const [dataUri, setDataUri] = useState('');

  useEffect(() => {
    if (!data) { setDataUri(''); return; }
    const reader = new FileReader();
    reader.onload = () => setDataUri(String(reader.result));
    reader.readAsDataURL(data.file);
  }, [data]);

  const b64 = useMemo(() => dataUri.split(',')[1] ?? '', [dataUri]);
  const css = dataUri ? `background-image: url("${dataUri}");` : '';
  const html = dataUri ? `<img src="${dataUri}" alt="">` : '';

  return (
    <div className="space-y-5">
      <ImageUpload data={data} error={error} load={load} loadSample={loadSample} />
      {data && dataUri && (
        <div className="panel space-y-4">
          <p className="text-sm opacity-70" aria-live="polite">
            {data.width} × {data.height} px · file {formatBytes(data.file.size)} · Base64 length {b64.length.toLocaleString()} characters
            {' '}(+{(((b64.length / Math.max(1, data.file.size)) - 1) * 100).toFixed(1)}% vs binary)
          </p>
          <div>
            <label className="label" htmlFor="i2b-uri">Data URI</label>
            <textarea id="i2b-uri" aria-label="Data URI output" className="input font-mono text-xs" rows={5} readOnly value={dataUri} />
          </div>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={dataUri} label="Copy data URI" />
            <CopyButton text={b64} label="Copy Base64 only" />
            <CopyButton text={css} label="Copy CSS snippet" />
            <CopyButton text={html} label="Copy HTML img tag" />
            <button type="button" className="btn-secondary" onClick={() => downloadText(dataUri, 'image-data-uri.txt')}>
              Download .txt
            </button>
          </div>
          <p className="text-sm opacity-60">Data URIs embed the image directly in HTML/CSS — handy for small icons, but they block browser caching, so avoid them for large photos.</p>
        </div>
      )}
    </div>
  );
}
