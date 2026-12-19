import { useState } from 'react';
import { LinkResult, Note, TextField } from '../../components/batch29';

export default function WhatsappLinkGenerator() {
  const [phone, setPhone] = useState('+880 1XXX-XXXXXX');
  const [message, setMessage] = useState('Hello! I found you through Mika Tools.');
  const digits = phone.replace(/\D/g, '');
  const url = `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Phone number (with country code)" value={phone} onChange={setPhone}
            hint="Spaces, +, dashes and brackets are removed automatically." />
          <TextField label="Prefilled message" value={message} onChange={setMessage} />
        </div>
        {digits.length < 7 && <p className="text-sm text-red-600 dark:text-red-400">Enter a full international number, e.g. +880 1XXX-XXXXXX.</p>}
      </div>
      <LinkResult url={url} label="Chat on WhatsApp" />
      <Note>wa.me links open a chat with the message prefilled — the visitor still presses send. Works on mobile and WhatsApp Web.</Note>
    </div>
  );
}
