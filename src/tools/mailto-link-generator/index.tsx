import { useState } from 'react';
import { LinkResult, Note, TextField } from '../../components/batch29';

export default function MailtoLinkGenerator() {
  const [to, setTo] = useState('hello@example.com');
  const [subject, setSubject] = useState('Question about Mika Tools');
  const [body, setBody] = useState('Hi,\n\nI have a question about…');
  const [cc, setCc] = useState('');
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  if (cc) params.set('cc', cc);
  const qs = params.toString();
  const url = `mailto:${to.trim()}${qs ? `?${qs}` : ''}`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Recipient email" value={to} onChange={setTo} />
          <TextField label="CC (optional)" value={cc} onChange={setCc} />
          <TextField label="Subject" value={subject} onChange={setSubject} />
        </div>
        <div>
          <span className="label">Body</span>
          <textarea aria-label="Body" className="input resize-y" rows={4} value={body}
            onChange={(e) => setBody(e.target.value)} />
        </div>
      </div>
      <LinkResult url={url} label="Send email" />
      <Note>Opens the visitor's mail app with everything prefilled. Line breaks and special characters are encoded correctly.</Note>
    </div>
  );
}
