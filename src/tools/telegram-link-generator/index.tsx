import { useState } from 'react';
import { LinkResult, Note, SelectField, TextField } from '../../components/batch29';

export default function TelegramLinkGenerator() {
  const [mode, setMode] = useState('share');
  const [url, setUrl] = useState('https://kaziabirdev.github.io/Mika-Tools/');
  const [text, setText] = useState('600 free browser tools — no uploads!');
  const [username, setUsername] = useState('mika_tools');
  const link = mode === 'share'
    ? `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
    : `https://t.me/${username.replace(/^@/, '').trim()}`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <SelectField label="Link type" value={mode} onChange={setMode} options={[
          { value: 'share', label: 'Share a link' }, { value: 'profile', label: 'Profile / channel link' },
        ]} />
        {mode === 'share' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="URL to share" value={url} onChange={setUrl} />
            <TextField label="Share text" value={text} onChange={setText} />
          </div>
        ) : (
          <TextField label="Telegram username" value={username} onChange={setUsername} hint="With or without @." />
        )}
      </div>
      <LinkResult url={link} label={mode === 'share' ? 'Share on Telegram' : 'Open Telegram'} />
      <Note>Share links open Telegram's share sheet; profile links go straight to the user, group or channel.</Note>
    </div>
  );
}
