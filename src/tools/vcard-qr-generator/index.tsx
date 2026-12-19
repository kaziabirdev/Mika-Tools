import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { CalcError } from '../../components/calc';
import { TextField } from '../../components/socialtool';
import { CopyButton, DownloadButton, useToast } from '../../components/ui/primitives';
import { downloadBlob, downloadText } from '../../lib/utils';

/** vCard 3.0 escaping: backslash, comma, semicolon, newline. */
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\n/g, '\\n');

export default function VcardQrGenerator() {
  const toast = useToast();
  const [first, setFirst] = useState('Kazi');
  const [last, setLast] = useState('Abir');
  const [org, setOrg] = useState('Mika Tools');
  const [title, setTitle] = useState('Software Developer');
  const [phone, setPhone] = useState('+8801XXXXXXXXX');
  const [email, setEmail] = useState('hello@example.com');
  const [website, setWebsite] = useState('https://kaziabirdev.github.io/Mika-Tools/');
  const [address, setAddress] = useState('Dhaka, Bangladesh');
  const [png, setPng] = useState('');
  const [svg, setSvg] = useState('');
  const [error, setError] = useState<string | null>(null);

  const vcard = [
    'BEGIN:VCARD', 'VERSION:3.0',
    `N:${esc(last)};${esc(first)};;;`,
    `FN:${esc(`${first} ${last}`.trim())}`,
    org.trim() && `ORG:${esc(org)}`,
    title.trim() && `TITLE:${esc(title)}`,
    phone.trim() && `TEL;TYPE=CELL:${esc(phone)}`,
    email.trim() && `EMAIL:${esc(email)}`,
    website.trim() && `URL:${esc(website)}`,
    address.trim() && `ADR:;;${esc(address)};;;;`,
    'END:VCARD',
  ].filter(Boolean).join('\r\n');

  useEffect(() => {
    let cancelled = false;
    if (!first.trim() && !last.trim()) { setError('Enter at least a first or last name.'); setPng(''); return; }
    setError(null);
    Promise.all([
      QRCode.toDataURL(vcard, { width: 640, margin: 2, errorCorrectionLevel: 'M' }),
      QRCode.toString(vcard, { type: 'svg', margin: 2, errorCorrectionLevel: 'M' }),
    ]).then(([p, s]) => { if (!cancelled) { setPng(p); setSvg(s); } })
      .catch(() => { if (!cancelled) setError('Contact details are too long for one QR code — shorten some fields.'); });
    return () => { cancelled = true; };
  }, [vcard, first, last]);

  const downloadPng = async () => {
    const blob = await (await fetch(png)).blob();
    downloadBlob(blob, 'contact-qr.png');
    toast('Contact QR downloaded');
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel h-fit space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="First name" value={first} onChange={setFirst} />
          <TextField label="Last name" value={last} onChange={setLast} />
          <TextField label="Organization" value={org} onChange={setOrg} />
          <TextField label="Job title" value={title} onChange={setTitle} />
          <TextField label="Phone" value={phone} onChange={setPhone} />
          <TextField label="Email" value={email} onChange={setEmail} />
        </div>
        <TextField label="Website" value={website} onChange={setWebsite} />
        <TextField label="Address" value={address} onChange={setAddress} />
        <CalcError message={error} />
        <p className="text-sm opacity-70">Scanning the code offers “Add contact” on iOS and Android — no app needed.</p>
      </div>
      <div className="space-y-4">
        <div className="panel flex flex-col items-center gap-4">
          {png
            ? <img src={png} alt="Contact QR code" className="w-64 max-w-full rounded-xl border border-neutral-200 bg-white p-2 dark:border-neutral-800" />
            : <p className="py-16 text-sm opacity-60">Fill in your details to generate the code.</p>}
          <div className="flex flex-wrap justify-center gap-2">
            <DownloadButton onClick={downloadPng} label="Download PNG" disabled={!png} />
            <DownloadButton onClick={() => downloadText(svg, 'contact-qr.svg', 'image/svg+xml')} label="Download SVG" disabled={!svg} />
            <DownloadButton onClick={() => downloadText(vcard, 'contact.vcf', 'text/vcard')} label="Download .vcf" />
          </div>
        </div>
        <div className="panel space-y-2">
          <span className="label">vCard payload</span>
          <textarea aria-label="vCard payload" readOnly rows={8} value={vcard}
            className="input w-full font-mono text-xs" onFocus={(e) => e.target.select()} />
          <div className="flex justify-end"><CopyButton text={vcard} label="Copy vCard" /></div>
        </div>
      </div>
    </div>
  );
}
