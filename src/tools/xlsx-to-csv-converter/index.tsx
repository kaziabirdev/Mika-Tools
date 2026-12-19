import { useState } from 'react';
import JSZip from 'jszip';
import { CalcError } from '../../components/calc';
import { downloadBlob } from '../../components/audiotool';
import { OutputPanel } from '../../components/devtool';
import { Dropzone, DownloadButton } from '../../components/ui/primitives';

/** Convert Excel sheets to CSV with SheetJS (xlsx), loaded lazily. */
export default function XlsxToCsv() {
  const [sheets, setSheets] = useState<{ name: string; csv: string }[]>([]);
  const [selected, setSelected] = useState(0);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async (files: File[]) => {
    setBusy(true); setError(null); setSheets([]);
    try {
      const XLSX = await import('xlsx');
      const wb = XLSX.read(await files[0].arrayBuffer(), { type: 'array' });
      if (wb.SheetNames.length === 0) throw new Error('No sheets found in that workbook.');
      setSheets(wb.SheetNames.map((name) => ({
        name,
        csv: XLSX.utils.sheet_to_csv(wb.Sheets[name]),
      })));
      setSelected(0);
      setFileName(files[0].name);
    } catch (e) {
      setError('Could not read that spreadsheet: ' + (e instanceof Error ? e.message : 'unknown error'));
    } finally { setBusy(false); }
  };

  const downloadAll = async () => {
    const zip = new JSZip();
    sheets.forEach((s) => zip.file(`${s.name.replace(/[^\w-]+/g, '_')}.csv`, s.csv));
    downloadBlob(await zip.generateAsync({ type: 'blob' }), fileName.replace(/\.[^.]+$/, '') + '-csv.zip');
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone accept=".xlsx,.xls,.ods" onFiles={load}
          hint="Excel .xlsx/.xls or OpenDocument .ods — converted locally with SheetJS." />
        <CalcError message={error} />
        {busy && <p className="text-sm opacity-70">Reading workbook…</p>}
        {sheets.length > 0 && (
          <>
            <p className="text-sm"><strong>{fileName}</strong> · {sheets.length} sheet(s)</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Sheet">
              {sheets.map((s, i) => (
                <button key={s.name} type="button" aria-pressed={selected === i} onClick={() => setSelected(i)}
                  className={`chip ${selected === i ? 'chip-active' : ''}`}>{s.name}</button>
              ))}
            </div>
            {sheets.length > 1 && <DownloadButton label="Download all sheets as ZIP of CSVs" onClick={downloadAll} />}
          </>
        )}
      </div>
      {sheets[selected] && (
        <OutputPanel label={`CSV — ${sheets[selected].name}`} value={sheets[selected].csv}
          downloadName={`${sheets[selected].name.replace(/[^\w-]+/g, '_')}.csv`} />
      )}
    </div>
  );
}
