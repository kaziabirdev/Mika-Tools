import { useMemo, useState } from 'react';

const TYPES: [string, string, string][] = [
  ['html', 'text/html', 'Web page'], ['htm', 'text/html', 'Web page'],
  ['css', 'text/css', 'Stylesheet'], ['js', 'text/javascript', 'JavaScript'],
  ['mjs', 'text/javascript', 'JavaScript module'], ['json', 'application/json', 'JSON data'],
  ['xml', 'application/xml', 'XML data'], ['txt', 'text/plain', 'Plain text'],
  ['md', 'text/markdown', 'Markdown'], ['csv', 'text/csv', 'CSV spreadsheet data'],
  ['png', 'image/png', 'PNG image'], ['jpg', 'image/jpeg', 'JPEG image'],
  ['jpeg', 'image/jpeg', 'JPEG image'], ['gif', 'image/gif', 'GIF image'],
  ['webp', 'image/webp', 'WebP image'], ['svg', 'image/svg+xml', 'SVG vector image'],
  ['ico', 'image/x-icon', 'Favicon'], ['avif', 'image/avif', 'AVIF image'],
  ['bmp', 'image/bmp', 'Bitmap image'], ['tiff', 'image/tiff', 'TIFF image'],
  ['mp3', 'audio/mpeg', 'MP3 audio'], ['wav', 'audio/wav', 'WAV audio'],
  ['ogg', 'audio/ogg', 'Ogg audio'], ['flac', 'audio/flac', 'FLAC audio'],
  ['m4a', 'audio/mp4', 'AAC audio'], ['mp4', 'video/mp4', 'MP4 video'],
  ['webm', 'video/webm', 'WebM video'], ['mov', 'video/quicktime', 'QuickTime video'],
  ['avi', 'video/x-msvideo', 'AVI video'], ['mkv', 'video/x-matroska', 'Matroska video'],
  ['pdf', 'application/pdf', 'PDF document'], ['zip', 'application/zip', 'ZIP archive'],
  ['gz', 'application/gzip', 'Gzip archive'], ['tar', 'application/x-tar', 'Tar archive'],
  ['rar', 'application/vnd.rar', 'RAR archive'],
  ['7z', 'application/x-7z-compressed', '7-Zip archive'],
  ['doc', 'application/msword', 'Word document (legacy)'],
  ['docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'Word document'],
  ['xls', 'application/vnd.ms-excel', 'Excel spreadsheet (legacy)'],
  ['xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Excel spreadsheet'],
  ['ppt', 'application/vnd.ms-powerpoint', 'PowerPoint (legacy)'],
  ['pptx', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'PowerPoint'],
  ['odt', 'application/vnd.oasis.opendocument.text', 'OpenDocument text'],
  ['wasm', 'application/wasm', 'WebAssembly'],
  ['woff', 'font/woff', 'WOFF font'], ['woff2', 'font/woff2', 'WOFF2 font'],
  ['ttf', 'font/ttf', 'TrueType font'], ['otf', 'font/otf', 'OpenType font'],
  ['yaml', 'application/yaml', 'YAML data'], ['yml', 'application/yaml', 'YAML data'],
  ['toml', 'application/toml', 'TOML config'], ['sh', 'application/x-sh', 'Shell script'],
  ['php', 'application/x-httpd-php', 'PHP script'],
  ['epub', 'application/epub+zip', 'EPUB ebook'],
  ['webmanifest', 'application/manifest+json', 'PWA manifest'],
  ['bin', 'application/octet-stream', 'Generic binary'],
];

export default function MimeTypeLookup() {
  const [query, setQuery] = useState('png');
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^\./, '');
    if (!q) return TYPES;
    return TYPES.filter(([ext, mime, desc]) =>
      ext.includes(q) || mime.toLowerCase().includes(q) || desc.toLowerCase().includes(q));
  }, [query]);

  return (
    <div className="space-y-5">
      <div className="panel">
        <label htmlFor="mime-q" className="label">Search extension, MIME type or keyword</label>
        <input id="mime-q" className="input" value={query} placeholder="png, image/, video…"
          onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="panel overflow-x-auto">
        <span className="label">{rows.length} types</span>
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b border-neutral-200 dark:border-neutral-800">
            <th className="py-2 pr-3 font-semibold">Extension</th>
            <th className="py-2 pr-3 font-semibold">MIME type</th>
            <th className="py-2 font-semibold">Description</th>
          </tr></thead>
          <tbody>
            {rows.map(([ext, mime, desc]) => (
              <tr key={ext} className="border-b border-neutral-100 dark:border-neutral-800/60">
                <td className="py-2 pr-3 font-mono font-bold">.{ext}</td>
                <td className="py-2 pr-3 font-mono">{mime}</td>
                <td className="py-2 opacity-80">{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="py-4 text-sm opacity-70">No MIME type matches.</p>}
      </div>
      <p className="text-sm opacity-70">
        Common IANA-registered types. An extension alone does not prove a file's real content —
        servers should sniff or validate uploads, not trust the name.
      </p>
    </div>
  );
}
