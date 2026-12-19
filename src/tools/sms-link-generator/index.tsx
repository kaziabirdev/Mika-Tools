import { useState } from 'react';
import { LinkResult, Note, TextField } from '../../components/batch29';

export default function SmsLinkGenerator() {
  const [phone, setPhone] = useState('+8801XXXXXXXXX');
  const [message, setMessage] = useState('Hello from Mika Tools!');
  const clean = phone.replace(/[^\d+]/g, '');
  const url = `sms:${clean}${message ? `?&body=${encodeURIComponent(message)}` : ''}`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Phone number" value={phone} onChange={setPhone} hint="International format works best, e.g. +8801XXXXXXXXX." />
          <TextField label="Prefilled message" value={message} onChange={setMessage} />
        </div>
      </div>
      <LinkResult url={url} label="Send SMS" />
      <Note>The ?&body= form works on both iOS and Android. On desktop without an SMS app the link may do nothing — that's expected.</Note>
    </div>
  );
}
