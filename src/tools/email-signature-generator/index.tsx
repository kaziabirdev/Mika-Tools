import { useMemo, useState } from 'react';
import { ColorField, TextField } from '../../components/socialtool';
import { CopyButton, DownloadButton } from '../../components/ui/primitives';
import { downloadText } from '../../lib/utils';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const safeUrl = (s: string) => (/^https?:\/\//i.test(s.trim()) ? s.trim() : s.trim() ? `https://${s.trim()}` : '');

export default function EmailSignatureGenerator() {
  const [name, setName] = useState('Kazi Abir');
  const [title, setTitle] = useState('Software Developer');
  const [company, setCompany] = useState('Mika Tools');
  const [email, setEmail] = useState('hello@example.com');
  const [phone, setPhone] = useState('+880 1XXX-XXXXXX');
  const [website, setWebsite] = useState('kaziabirdev.github.io/Mika-Tools');
  const [accent, setAccent] = useState('#d6006d');

  const html = useMemo(() => {
    const web = safeUrl(website);
    const rows: string[] = [];
    if (email.trim()) rows.push(`<a href="mailto:${esc(email.trim())}" style="color:#2563eb;text-decoration:none">${esc(email.trim())}</a>`);
    if (phone.trim()) rows.push(`<span style="color:#374151">${esc(phone.trim())}</span>`);
    if (web) rows.push(`<a href="${esc(web)}" style="color:#2563eb;text-decoration:none">${esc(website.trim())}</a>`);
    return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:#111827">
  <tr>
    <td style="border-left:4px solid ${accent};padding-left:14px">
      <div style="font-size:18px;font-weight:bold;color:#111827">${esc(name)}</div>
      <div style="color:#4b5563">${esc(title)}${company.trim() ? ` · ${esc(company)}` : ''}</div>
      <div style="margin-top:6px">${rows.join('<br>')}</div>
    </td>
  </tr>
</table>`;
  }, [name, title, company, email, phone, website, accent]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="panel h-fit space-y-4">
        <TextField label="Full name" value={name} onChange={setName} />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Job title" value={title} onChange={setTitle} />
          <TextField label="Company" value={company} onChange={setCompany} />
        </div>
        <TextField label="Email" value={email} onChange={setEmail} />
        <TextField label="Phone" value={phone} onChange={setPhone} />
        <TextField label="Website" value={website} onChange={setWebsite} />
        <ColorField label="Accent color" value={accent} onChange={setAccent} />
      </div>
      <div className="space-y-4">
        <div className="panel space-y-3">
          <span className="label">Preview</span>
          <div className="rounded-xl bg-white p-5" dangerouslySetInnerHTML={{ __html: html }} />
          <p className="text-sm opacity-70">
            Table-based HTML with inline styles — pastes cleanly into Gmail, Outlook and Apple Mail signature settings.
          </p>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={html} label="Copy HTML" />
            <DownloadButton onClick={() => downloadText(html, 'email-signature.html', 'text/html')} label="Download .html" />
          </div>
        </div>
        <div className="panel space-y-2">
          <span className="label">HTML code</span>
          <textarea aria-label="Signature HTML" readOnly rows={10} value={html}
            className="input w-full font-mono text-xs" onFocus={(e) => e.target.select()} />
        </div>
      </div>
    </div>
  );
}
