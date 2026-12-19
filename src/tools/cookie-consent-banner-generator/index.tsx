import { useState } from 'react';
import { Note, OutputPanel, SelectField, SnippetPreview, TextField, esc } from '../../components/batch29';

export default function CookieConsentBannerGenerator() {
  const [message, setMessage] = useState('We use cookies to improve your experience. By clicking Accept, you agree to our cookie policy.');
  const [accept, setAccept] = useState('Accept');
  const [decline, setDecline] = useState('Decline');
  const [position, setPosition] = useState('bottom');
  const [policyUrl, setPolicyUrl] = useState('/privacy');
  const posCss = position === 'bottom'
    ? 'left: 16px; right: 16px; bottom: 16px;'
    : 'left: 16px; bottom: 16px; max-width: 380px;';
  const html = `<div id="cookie-banner" class="cookie-banner" hidden>
  <p>${esc(message)} <a href="${esc(policyUrl)}">Learn more</a></p>
  <div class="cookie-actions">
    <button id="cookie-decline">${esc(decline)}</button>
    <button id="cookie-accept" class="primary">${esc(accept)}</button>
  </div>
</div>

<style>
.cookie-banner {
  position: fixed; ${posCss} z-index: 9999;
  display: flex; gap: 16px; align-items: center; flex-wrap: wrap;
  background: #111827; color: #f9fafb; border-radius: 16px;
  padding: 18px 20px; font-family: system-ui, sans-serif;
  box-shadow: 0 24px 48px rgba(0,0,0,.28);
}
.cookie-banner p { margin: 0; flex: 1 1 260px; line-height: 1.55; }
.cookie-banner a { color: #c4b5fd; }
.cookie-actions { display: flex; gap: 10px; }
.cookie-actions button {
  padding: 10px 18px; border-radius: 10px; cursor: pointer;
  border: 1px solid #4b5563; background: transparent; color: inherit; font-weight: 600;
}
.cookie-actions .primary { background: #7c3aed; border-color: #7c3aed; color: #fff; }
</style>

<script>
  const banner = document.getElementById('cookie-banner');
  const store = {
    get() { try { return localStorage.getItem('cookie-consent'); } catch { return null; } },
    set(v) { try { localStorage.setItem('cookie-consent', v); } catch {} },
  };
  if (!store.get()) banner.hidden = false;
  const choose = (value) => {
    store.set(value);
    banner.hidden = true;
    // Load analytics/marketing scripts only when value === 'accepted'.
  };
  document.getElementById('cookie-accept').onclick = () => choose('accepted');
  document.getElementById('cookie-decline').onclick = () => choose('declined');
</script>
`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Banner message" value={message} onChange={setMessage} />
          <TextField label="Privacy policy URL" value={policyUrl} onChange={setPolicyUrl} />
          <TextField label="Accept button" value={accept} onChange={setAccept} />
          <TextField label="Decline button" value={decline} onChange={setDecline} />
          <SelectField label="Position" value={position} onChange={setPosition} options={[
            { value: 'bottom', label: 'Bottom bar' }, { value: 'corner', label: 'Bottom-left card' },
          ]} />
        </div>
      </div>
      <SnippetPreview html={html} height={230} />
      <OutputPanel label="HTML + CSS + JS snippet" value={html} downloadName="cookie-banner.html" />
      <Note>This banner itself sets no tracking cookies — it only remembers the choice in localStorage. Load analytics only after "accepted". This is a UI snippet, not legal advice; check your local consent rules.</Note>
    </div>
  );
}
