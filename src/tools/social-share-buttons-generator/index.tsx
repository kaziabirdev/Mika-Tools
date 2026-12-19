import { useState } from 'react';
import { CheckField, Note, OutputPanel, PreviewBox, TextField, } from '../../components/batch29';

const NETWORKS = [
  { id: 'x', name: 'X (Twitter)', color: '#000000', url: (u: string, t: string) => `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
  { id: 'facebook', name: 'Facebook', color: '#1877f2', url: (u: string) => `https://www.facebook.com/sharer/sharer.php?u=${u}` },
  { id: 'linkedin', name: 'LinkedIn', color: '#0a66c2', url: (u: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
  { id: 'whatsapp', name: 'WhatsApp', color: '#25d366', url: (u: string, t: string) => `https://wa.me/?text=${t}%20${u}` },
  { id: 'telegram', name: 'Telegram', color: '#229ed9', url: (u: string, t: string) => `https://t.me/share/url?url=${u}&text=${t}` },
  { id: 'email', name: 'Email', color: '#6b7280', url: (u: string, t: string) => `mailto:?subject=${t}&body=${u}` },
] as const;

export default function SocialShareButtonsGenerator() {
  const [url, setUrl] = useState('https://kaziabirdev.github.io/Mika-Tools/');
  const [title, setTitle] = useState('Mika Tools — 600 free browser tools');
  const [enabled, setEnabled] = useState<Record<string, boolean>>({ x: true, facebook: true, linkedin: true, whatsapp: true, telegram: false, email: false });
  const u = encodeURIComponent(url), t = encodeURIComponent(title);
  const active = NETWORKS.filter((n) => enabled[n.id]);
  const html = `<div class="share-buttons">
${active.map((n) => `  <a href="${n.url(u, t)}" target="_blank" rel="noopener noreferrer" style="background:${n.color}">${n.name}</a>`).join('\n')}
</div>

<style>
.share-buttons { display: flex; gap: 10px; flex-wrap: wrap; font-family: system-ui, sans-serif; }
.share-buttons a {
  color: #fff; text-decoration: none; font-weight: 700;
  padding: 10px 16px; border-radius: 999px; font-size: 14px;
}
.share-buttons a:hover { filter: brightness(1.1); }
</style>
`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Page URL to share" value={url} onChange={setUrl} />
          <TextField label="Share title / text" value={title} onChange={setTitle} />
        </div>
        <div className="flex flex-wrap gap-5">
          {NETWORKS.map((n) => (
            <CheckField key={n.id} label={n.name} checked={!!enabled[n.id]}
              onChange={(v) => setEnabled((e) => ({ ...e, [n.id]: v }))} />
          ))}
        </div>
      </div>
      <PreviewBox>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {active.map((n) => (
            <a key={n.id} href={n.url(u, t)} target="_blank" rel="noopener noreferrer"
              style={{ background: n.color, color: '#fff', textDecoration: 'none', fontWeight: 700, padding: '10px 16px', borderRadius: 999, fontSize: 14 }}>{n.name}</a>
          ))}
        </div>
      </PreviewBox>
      <OutputPanel label="HTML + CSS code" value={html} downloadName="share-buttons.html" />
      <Note>Plain share-intent links — no tracking scripts, no SDKs. URL and title are percent-encoded for you.</Note>
    </div>
  );
}
