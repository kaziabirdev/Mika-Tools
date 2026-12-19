import { useState } from 'react';
import JSZip from 'jszip';
import { CalcError } from '../../components/calc';
import { OutputPanel } from '../../components/devtool';
import { Dropzone } from '../../components/ui/primitives';

/** Extract plain text from .docx by parsing word/document.xml (own parser). */
export default function DocxToText() {
  const [output, setOutput] = useState('');
  const [info, setInfo] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async (files: File[]) => {
    setBusy(true); setError(null); setOutput(''); setInfo('');
    try {
      const zip = await JSZip.loadAsync(files[0]);
      const docFile = zip.file('word/document.xml');
      if (!docFile) throw new Error('No word/document.xml inside — is this really a .docx file?');
      const xml = await docFile.async('string');
      const doc = new DOMParser().parseFromString(xml, 'application/xml');
      if (doc.querySelector('parsererror')) throw new Error('The document XML is malformed.');
      const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
      const lines: string[] = [];
      const paras = doc.getElementsByTagNameNS(W, 'p');
      for (const p of Array.from(paras)) {
        let line = '';
        const walk = (node: Node) => {
          for (const child of Array.from(node.childNodes)) {
            const local = (child as Element).localName;
            if (local === 't') line += child.textContent ?? '';
            else if (local === 'tab') line += '\t';
            else if (local === 'br' || local === 'cr') line += '\n';
            else walk(child);
          }
        };
        walk(p);
        lines.push(line);
      }
      const text = lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
      setOutput(text);
      const words = text ? text.split(/\s+/).length : 0;
      setInfo(`${files[0].name}: ${lines.length} paragraphs, ${words.toLocaleString()} words. Text only — formatting, images and headers/footers are not included.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that file.');
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <Dropzone accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onFiles={load}
          hint="Reads .docx (Word) files locally — nothing is uploaded." />
        <CalcError message={error} />
        {busy && <p className="text-sm opacity-70">Extracting text…</p>}
        {info && <p className="text-sm opacity-80">{info}</p>}
      </div>
      <OutputPanel label="Extracted text" value={output} downloadName="extracted-text.txt"
        placeholder="Upload a .docx file and its text will appear here…" />
    </div>
  );
}
