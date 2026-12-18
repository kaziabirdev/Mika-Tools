import { useRef, useState } from 'react';
import { domToPng } from 'modern-screenshot';
import {
  AlertTriangle, ArrowDown, ArrowUp, BatteryFull, Camera, Check, CheckCheck, ChevronLeft,
  Eraser, ImageDown, Mic, Phone, Plus, Signal, Smile, Trash2, Video, Wifi,
} from 'lucide-react';
import { LoadingSpinner, useToast } from '../../components/ui/primitives';
import { downloadBlob } from '../../lib/utils';

type Platform = 'whatsapp' | 'imessage';
type Side = 'sent' | 'received';

interface Msg {
  id: number;
  side: Side;
  text: string;
  time: string;
  read: boolean;
}

let nextId = 1;
const msg = (side: Side, text: string, time: string, read = true): Msg =>
  ({ id: nextId++, side, text, time, read });

const SAMPLE: Msg[] = [
  msg('received', 'Hey! Did you finish the design for the landing page?', '10:12 AM'),
  msg('sent', 'Almost there — just polishing the hero section ✨', '10:14 AM'),
  msg('received', 'Nice! Can you share a preview?', '10:15 AM'),
  msg('sent', 'Sure, sending it over in a minute. I think you will love the new gradient.', '10:16 AM'),
  msg('received', 'Perfect, thank you so much! 🙌', '10:17 AM'),
  msg('sent', 'Anytime! Let me know if you want any tweaks.', '10:18 AM', false),
];

function dataUrlToBlob(dataUrl: string): Blob {
  const [head, body] = dataUrl.split(',');
  const mime = /data:([^;]+)/.exec(head)?.[1] ?? 'image/png';
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export default function ChatMockupGenerator() {
  const toast = useToast();
  const [platform, setPlatform] = useState<Platform>('whatsapp');
  const [dark, setDark] = useState(false);
  const [name, setName] = useState('Alex Rahman');
  const [status, setStatus] = useState('online');
  const [initialOverride, setInitialOverride] = useState('');
  const [messages, setMessages] = useState<Msg[]>(SAMPLE);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const phoneRef = useRef<HTMLDivElement>(null);

  const wa = platform === 'whatsapp';
  const initial = (initialOverride.trim() || name.trim().charAt(0) || '?').toUpperCase().slice(0, 2);

  // Palette per platform + mode (inline styles so the export is exact).
  const c = wa
    ? dark
      ? { bg: '#0b141a', header: '#1f2c34', headerText: '#e9edef', sub: '#8696a0', sent: '#005c4b', received: '#1f2c34', text: '#e9edef', meta: 'rgba(233,237,239,0.6)', inputBg: '#1f2c34', frame: '#111b21' }
      : { bg: '#efeae2', header: '#f0f2f5', headerText: '#111b21', sub: '#667781', sent: '#d9fdd3', received: '#ffffff', text: '#111b21', meta: 'rgba(17,27,33,0.5)', inputBg: '#ffffff', frame: '#111b21' }
    : dark
      ? { bg: '#000000', header: '#1c1c1e', headerText: '#ffffff', sub: '#98989f', sent: '#0b84ff', received: '#26262a', text: '#ffffff', meta: '#98989f', inputBg: '#1c1c1e', frame: '#000000' }
      : { bg: '#ffffff', header: '#f6f6f6', headerText: '#000000', sub: '#8a8a8e', sent: '#0b84ff', received: '#e9e9eb', text: '#000000', meta: '#8a8a8e', inputBg: '#ffffff', frame: '#111111' };

  const update = (id: number, patch: Partial<Msg>) =>
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const remove = (id: number) => setMessages((prev) => prev.filter((m) => m.id !== id));
  const move = (index: number, dir: -1 | 1) =>
    setMessages((prev) => {
      const target = index + dir;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  const add = (side: Side) =>
    setMessages((prev) => [...prev, msg(side, side === 'sent' ? 'Your message…' : 'Their reply…', '10:20 AM')]);

  const loadSample = () => {
    setMessages(SAMPLE.map((m) => ({ ...m, id: nextId++ })));
    setName('Alex Rahman');
    setStatus(platform === 'whatsapp' ? 'online' : 'iMessage');
  };
  const clear = () => {
    setMessages([]);
    setError('');
  };

  const exportPng = async () => {
    const node = phoneRef.current;
    if (!node) return;
    setBusy(true);
    setError('');
    try {
      const dataUrl = await domToPng(node, { scale: 2 });
      downloadBlob(dataUrlToBlob(dataUrl), `${platform}-chat-mockup.png`);
      toast('PNG downloaded (2×, no watermark)');
    } catch {
      setError('Export failed in this browser. Try removing emoji or shortening the conversation.');
    } finally {
      setBusy(false);
    }
  };

  const lastSentId = [...messages].reverse().find((m) => m.side === 'sent')?.id;

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        {/* ---------- Editor ---------- */}
        <div className="space-y-4">
          <div className="panel space-y-4">
            <div className="flex flex-wrap gap-2">
              <button type="button" className={`chip ${wa ? 'chip-active' : ''}`}
                onClick={() => { setPlatform('whatsapp'); if (status === 'iMessage') setStatus('online'); }}>
                WhatsApp style
              </button>
              <button type="button" className={`chip ${!wa ? 'chip-active' : ''}`}
                onClick={() => { setPlatform('imessage'); if (status === 'online') setStatus('iMessage'); }}>
                iMessage style
              </button>
              <button type="button" className={`chip ${!dark ? 'chip-active' : ''}`} onClick={() => setDark(false)}>Light</button>
              <button type="button" className={`chip ${dark ? 'chip-active' : ''}`} onClick={() => setDark(true)}>Dark</button>
            </div>
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <div>
                <label className="label" htmlFor="cm-name">Contact name</label>
                <input id="cm-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label className="label" htmlFor="cm-status">Status</label>
                <input id="cm-status" className="input" value={status} onChange={(e) => setStatus(e.target.value)}
                  placeholder={wa ? 'online' : 'iMessage'} />
              </div>
              <div>
                <label className="label" htmlFor="cm-initial">Avatar</label>
                <input id="cm-initial" className="input w-20 text-center" maxLength={2} value={initialOverride}
                  placeholder={initial} onChange={(e) => setInitialOverride(e.target.value)} />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-secondary" onClick={loadSample}>Load sample conversation</button>
              <button type="button" className="btn-secondary" onClick={clear}>
                <Eraser className="h-4 w-4" /> Clear messages
              </button>
            </div>
          </div>

          <div className="panel space-y-3">
            <h3 className="font-semibold">Messages ({messages.length})</h3>
            {messages.length === 0 && (
              <p className="text-sm opacity-60">No messages yet — add one below or load the sample.</p>
            )}
            <ul className="space-y-3">
              {messages.map((m, i) => (
                <li key={m.id} className="rounded-2xl border border-neutral-200 p-3 dark:border-neutral-800">
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button"
                      className={`chip !px-3 !py-1 text-xs ${m.side === 'received' ? 'chip-active' : ''}`}
                      onClick={() => update(m.id, { side: 'received' })}>Received</button>
                    <button type="button"
                      className={`chip !px-3 !py-1 text-xs ${m.side === 'sent' ? 'chip-active' : ''}`}
                      onClick={() => update(m.id, { side: 'sent' })}>Sent</button>
                    <input aria-label="Message time" className="input !w-28 !py-1.5 text-xs"
                      value={m.time} onChange={(e) => update(m.id, { time: e.target.value })} placeholder="10:24 AM" />
                    {m.side === 'sent' && (
                      <label className="flex cursor-pointer items-center gap-1.5 text-xs opacity-80">
                        <input type="checkbox" checked={m.read} className="h-4 w-4 accent-violet-600"
                          onChange={(e) => update(m.id, { read: e.target.checked })} />
                        Read {wa ? '(blue ticks)' : ''}
                      </label>
                    )}
                    <span className="ml-auto flex gap-1">
                      <button type="button" aria-label="Move up" disabled={i === 0}
                        className="btn-secondary !px-2 !py-1.5 disabled:opacity-30" onClick={() => move(i, -1)}>
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" aria-label="Move down" disabled={i === messages.length - 1}
                        className="btn-secondary !px-2 !py-1.5 disabled:opacity-30" onClick={() => move(i, 1)}>
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" aria-label="Delete message"
                        className="btn-secondary !px-2 !py-1.5" onClick={() => remove(m.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  </div>
                  <textarea aria-label="Message text" className="input mt-2" rows={2}
                    value={m.text} onChange={(e) => update(m.id, { text: e.target.value })}
                    placeholder="Type a message…" />
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-secondary" onClick={() => add('received')}>
                <Plus className="h-4 w-4" /> Add received
              </button>
              <button type="button" className="btn-secondary" onClick={() => add('sent')}>
                <Plus className="h-4 w-4" /> Add sent
              </button>
            </div>
          </div>
        </div>

        {/* ---------- Preview ---------- */}
        <div className="space-y-4">
          <div className="flex justify-center">
            <div ref={phoneRef} className="w-[375px] max-w-full overflow-hidden rounded-[2.6rem] shadow-2xl"
              style={{ background: c.frame, padding: 10 }}>
              <div className="overflow-hidden rounded-[2.1rem]" style={{ background: c.bg }}>
                {/* Status bar */}
                <div className="relative flex items-center justify-between px-6 pb-1 pt-3 text-[12px] font-semibold"
                  style={{ background: c.header, color: c.headerText }}>
                  <span>9:41</span>
                  <span aria-hidden className="absolute left-1/2 top-1.5 h-[22px] w-24 -translate-x-1/2 rounded-full bg-black" />
                  <span className="flex items-center gap-1.5" aria-hidden>
                    <Signal className="h-3.5 w-3.5" />
                    <Wifi className="h-3.5 w-3.5" />
                    <BatteryFull className="h-4 w-4" />
                  </span>
                </div>
                {/* Header */}
                <div className="flex items-center gap-2.5 px-3 py-2.5"
                  style={{ background: c.header, color: c.headerText }}>
                  <ChevronLeft className="h-5 w-5 shrink-0" aria-hidden />
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[15px] font-semibold text-white"
                    style={{ background: wa ? '#00a884' : '#8e8e93' }}>
                    {initial}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold leading-tight">
                      {name.trim() || 'Contact'}
                    </span>
                    {status.trim() && (
                      <span className="block truncate text-[12px] leading-tight" style={{ color: c.sub }}>
                        {status.trim()}
                      </span>
                    )}
                  </span>
                  {wa ? (
                    <span className="flex shrink-0 gap-4 pr-1" aria-hidden>
                      <Video className="h-5 w-5" />
                      <Phone className="h-5 w-5" />
                    </span>
                  ) : (
                    <Video className="h-5 w-5 shrink-0" aria-hidden />
                  )}
                </div>

                {/* Messages */}
                <div className="flex min-h-[380px] flex-col gap-1.5 px-3 py-3">
                  {messages.length === 0 && (
                    <p className="m-auto max-w-[230px] rounded-xl px-3 py-2 text-center text-[12px]"
                      style={{ background: c.received, color: c.sub }}>
                      No messages yet. Add some in the editor to build your mockup.
                    </p>
                  )}
                  {messages.map((m) => {
                    const sent = m.side === 'sent';
                    return (
                      <div key={m.id} className={`flex flex-col ${sent ? 'items-end' : 'items-start'}`}>
                        <div
                          className="max-w-[78%] px-3 py-2 text-[14px] leading-snug shadow-sm"
                          style={{
                            background: sent ? c.sent : c.received,
                            color: sent && !wa ? '#ffffff' : c.text,
                            borderRadius: wa
                              ? sent ? '10px 0 10px 10px' : '0 10px 10px 10px'
                              : '18px',
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word',
                          }}
                        >
                          {m.text || '\u00a0'}
                          {wa && (
                            <span className="float-right ml-2 mt-2 flex items-center gap-0.5 text-[10px]"
                              style={{ color: c.meta }}>
                              {m.time}
                              {sent && (m.read
                                ? <CheckCheck className="h-3.5 w-3.5" style={{ color: '#53bdeb' }} aria-label="Read" />
                                : <Check className="h-3.5 w-3.5" aria-label="Sent" />)}
                            </span>
                          )}
                        </div>
                        {!wa && (
                          <span className="mt-0.5 px-1 text-[10px]" style={{ color: c.meta }}>
                            {m.time}
                            {sent && m.id === lastSentId && m.read ? ' · Read' : ''}
                            {sent && m.id === lastSentId && !m.read ? ' · Delivered' : ''}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Input bar */}
                <div className="flex items-center gap-2 px-3 pb-5 pt-1.5" style={{ background: c.bg }}>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                    style={{ color: c.sub }} aria-hidden>
                    <Plus className="h-5 w-5" />
                  </span>
                  <span className="flex flex-1 items-center justify-between rounded-full px-3.5 py-2 text-[13px]"
                    style={{
                      background: c.inputBg, color: c.sub,
                      border: wa ? 'none' : `1px solid ${dark ? '#3a3a3c' : '#d1d1d6'}`,
                    }}>
                    {wa ? 'Message' : 'iMessage'}
                    <Smile className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="flex shrink-0 items-center gap-2" style={{ color: c.sub }} aria-hidden>
                    <Camera className="h-5 w-5" />
                    <Mic className="h-5 w-5" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <button type="button" className="btn-primary" disabled={busy} onClick={exportPng}>
              <ImageDown className="h-4 w-4" /> {busy ? 'Rendering…' : 'Download PNG (2×, no watermark)'}
            </button>
          </div>
          {busy && <LoadingSpinner label="Rendering phone mockup…" />}
          {error && (
            <p className="flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300" role="alert">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
            </p>
          )}
          <p className="text-center text-sm opacity-60">
            For mockups and illustrations only — this is not a real conversation screenshot.
          </p>
        </div>
      </div>
    </div>
  );
}
