import { useMemo, useState } from 'react';
import { Note, OutputPanel, SnippetPreview, TextField, esc } from '../../components/batch29';

export default function CountdownTimerWidgetGenerator() {
  const defaultTarget = useMemo(() => {
    const d = new Date(Date.now() + 7 * 86400000);
    return d.toISOString().slice(0, 16);
  }, []);
  const [target, setTarget] = useState(defaultTarget);
  const [label, setLabel] = useState('Launch in');
  const [done, setDone] = useState('We are live!');
  const iso = target ? new Date(target).toISOString() : '';
  const html = `<div class="mika-countdown">
  <p class="cd-label">${esc(label)}</p>
  <div class="cd-units">
    <div><strong id="cd-days">0</strong><span>Days</span></div>
    <div><strong id="cd-hours">0</strong><span>Hours</span></div>
    <div><strong id="cd-mins">0</strong><span>Minutes</span></div>
    <div><strong id="cd-secs">0</strong><span>Seconds</span></div>
  </div>
  <p class="cd-done" hidden>${esc(done)}</p>
</div>

<style>
.mika-countdown { text-align: center; font-family: system-ui, sans-serif; padding: 24px; }
.cd-label { font-size: 18px; font-weight: 700; margin: 0 0 16px; }
.cd-units { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
.cd-units div {
  background: #111827; color: #fff; border-radius: 14px;
  padding: 16px 0; width: 92px;
}
.cd-units strong { display: block; font-size: 34px; }
.cd-units span { font-size: 12px; opacity: .75; text-transform: uppercase; letter-spacing: .08em; }
.cd-done { font-size: 26px; font-weight: 800; }
</style>

<script>
  const target = new Date(${JSON.stringify(iso)}).getTime();
  const pad = (n) => String(n).padStart(2, '0');
  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      document.querySelector('.cd-units').hidden = true;
      document.querySelector('.cd-done').hidden = false;
      clearInterval(timer);
      return;
    }
    document.getElementById('cd-days').textContent = Math.floor(diff / 86400000);
    document.getElementById('cd-hours').textContent = pad(Math.floor(diff / 3600000) % 24);
    document.getElementById('cd-mins').textContent = pad(Math.floor(diff / 60000) % 60);
    document.getElementById('cd-secs').textContent = pad(Math.floor(diff / 1000) % 60);
  }
  const timer = setInterval(tick, 1000);
  tick();
</script>
`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className="label">Target date & time</span>
            <input aria-label="Target date and time" type="datetime-local" className="input" value={target}
              onChange={(e) => setTarget(e.target.value)} />
          </div>
          <TextField label="Label" value={label} onChange={setLabel} />
          <TextField label="Message when finished" value={done} onChange={setDone} />
        </div>
      </div>
      <SnippetPreview html={html} height={240} />
      <OutputPanel label="Embed snippet (HTML + CSS + JS)" value={html} downloadName="countdown.html" />
      <Note>The target is stored as an absolute ISO timestamp, so every visitor counts down to the same moment in their own timezone.</Note>
    </div>
  );
}
