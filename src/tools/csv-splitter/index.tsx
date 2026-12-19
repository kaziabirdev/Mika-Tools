import { useMemo, useState } from 'react';
import JSZip from 'jszip';
import { AreaField, CheckField, grid2, Note, parseCsv, TextField, toCsv } from '../../components/batch28';
import { ErrorBox } from '../../components/devtool';
import { DownloadButton, Dropzone } from '../../components/ui/primitives';
import { downloadBlob } from '../../lib/utils';

const SAMPLE = `name,city,score
Ayesha,Dhaka,92
Rahim,Chattogram,85
Maria,Lisbon,97
Kenji,Kyoto,88
Fatima,Cairo,91
Lucas,Berlin,79
Priya,Delhi,95`;

export default function CsvSplitter() {
  const [input, setInput] = useState(SAMPLE);
  const [perFile, setPerFile] = useState('3');
  const [header, setHeader] = useState(true);
  const [base, setBase] = useState('part');
  const [status, setStatus] = useState('');

  const parsed = useMemo(() => parseCsv(input), [input]);
  const dataRows = header ? parsed.slice(1) : parsed;
  const per = Math.max(1, Math.floor(Number(perFile)) || 0);
  const fileCount = dataRows.length ? Math.ceil(dataRows.length / per) : 0;
  const error = !parsed.length ? 'Paste CSV data or drop a .csv file.'
    : header && parsed.length < 2 ? 'Only a header row found — add data rows.'
    : !(Number(perFile) >= 1) ? 'Rows per file must be at least 1.' : '';

  const download = async () => {
    const zip = new JSZip();
    for (let i = 0; i < fileCount; i++) {
      const chunk = dataRows.slice(i * per, (i + 1) * per);
      zip.file(`${base || 'part'}-${i + 1}.csv`, toCsv(header ? [parsed[0], ...chunk] : chunk));
    }
    downloadBlob(await zip.generateAsync({ type: 'blob' }), `${base || 'part'}-split.zip`);
    setStatus(`ZIP created with ${fileCount} CSV files.`);
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone accept=".csv,text/csv" compact hint="Or drop a .csv file to load it"
          onFiles={async (files) => setInput(await files[0].text())} />
        <AreaField label="CSV data" value={input} onChange={setInput} rows={9} mono />
        <div className={grid2}>
          <TextField label="Data rows per file" value={perFile} onChange={setPerFile} />
          <TextField label="File name prefix" value={base} onChange={setBase} />
        </div>
        <CheckField label="First row is a header (repeat it in every file)" checked={header} onChange={setHeader} />
        <ErrorBox message={error} />
        <div className="flex flex-wrap items-center gap-3">
          <DownloadButton label="Download ZIP of CSVs" disabled={!!error} onClick={download} />
          <span className="text-sm opacity-70">
            {dataRows.length} data rows → {fileCount} file{fileCount === 1 ? '' : 's'}{status ? ` · ${status}` : ''}
          </span>
        </div>
      </div>
      <Note>Quoted fields containing commas and newlines are parsed correctly (RFC 4180) and re-escaped in every part file.</Note>
    </div>
  );
}
