import { useState } from 'react';
import { Note, OutputPanel, SelectField, SnippetPreview, TextField, num } from '../../components/batch29';

export default function ToastNotificationGenerator() {
  const [message, setMessage] = useState('Saved successfully!');
  const [type, setType] = useState('success');
  const [position, setPosition] = useState('bottom-right');
  const [duration, setDuration] = useState('3500');
  const colors: Record<string, string> = { success: '#16a34a', error: '#dc2626', info: '#2563eb', warning: '#d97706' };
  const posCss = position === 'bottom-right' ? 'bottom: 20px; right: 20px;'
    : position === 'bottom-left' ? 'bottom: 20px; left: 20px;'
    : position === 'top-right' ? 'top: 20px; right: 20px;' : 'top: 20px; left: 50%; transform: translateX(-50%);';
  const html = `<button onclick="showToast()">Show toast</button>

<style>
.mika-toast {
  position: fixed; ${posCss} z-index: 9999;
  background: ${colors[type]}; color: #fff;
  padding: 14px 20px; border-radius: 12px;
  font-family: system-ui, sans-serif; font-weight: 600;
  box-shadow: 0 16px 36px rgba(0,0,0,.22);
  opacity: 0; transition: opacity .25s ease;
  pointer-events: none; max-width: min(90vw, 420px);
}
.mika-toast.show { opacity: 1; }
</style>

<script>
  function showToast(message = ${JSON.stringify(message)}) {
    document.querySelector('.mika-toast')?.remove();
    const toast = document.createElement('div');
    toast.className = 'mika-toast';
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, ${Math.max(500, num(duration, 3500))});
  }
</script>
`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Toast message" value={message} onChange={setMessage} />
          <SelectField label="Type" value={type} onChange={setType} options={[
            { value: 'success', label: 'Success (green)' }, { value: 'error', label: 'Error (red)' },
            { value: 'info', label: 'Info (blue)' }, { value: 'warning', label: 'Warning (amber)' },
          ]} />
          <SelectField label="Position" value={position} onChange={setPosition} options={[
            { value: 'bottom-right', label: 'Bottom right' }, { value: 'bottom-left', label: 'Bottom left' },
            { value: 'top-right', label: 'Top right' }, { value: 'top-center', label: 'Top center' },
          ]} />
          <TextField label="Duration (ms)" value={duration} onChange={setDuration} />
        </div>
      </div>
      <SnippetPreview html={html} height={170} />
      <OutputPanel label="HTML + CSS + JS snippet" value={html} downloadName="toast.html" />
      <Note>Call showToast('Your message') from anywhere. role="status" announces it to screen readers.</Note>
    </div>
  );
}
