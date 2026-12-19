import { useState } from 'react';
import { Note, OutputPanel, SnippetPreview, TextField, esc } from '../../components/batch29';

export default function ModalGenerator() {
  const [title, setTitle] = useState('Delete this file?');
  const [body, setBody] = useState('This action cannot be undone. The file will be removed permanently.');
  const [confirm, setConfirm] = useState('Delete');
  const [cancel, setCancel] = useState('Cancel');
  const html = `<button id="open-modal">Open modal</button>

<dialog id="mika-modal" class="mika-modal">
  <h3>${esc(title)}</h3>
  <p>${esc(body)}</p>
  <form method="dialog" class="mika-modal-actions">
    <button value="cancel">${esc(cancel)}</button>
    <button value="confirm" class="danger">${esc(confirm)}</button>
  </form>
</dialog>

<style>
.mika-modal {
  border: 0; border-radius: 18px; padding: 28px;
  max-width: 420px; width: calc(100% - 40px);
  font-family: system-ui, sans-serif;
  box-shadow: 0 30px 60px rgba(0,0,0,.25);
}
.mika-modal::backdrop { background: rgba(17,24,39,.55); backdrop-filter: blur(2px); }
.mika-modal h3 { margin: 0 0 10px; }
.mika-modal p { color: #4b5563; line-height: 1.6; }
.mika-modal-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 22px; }
.mika-modal-actions button {
  padding: 10px 18px; border-radius: 10px; border: 1px solid #d1d5db;
  background: #fff; font-weight: 600; cursor: pointer;
}
.mika-modal-actions .danger { background: #dc2626; border-color: #dc2626; color: #fff; }
</style>

<script>
  const modal = document.getElementById('mika-modal');
  document.getElementById('open-modal').addEventListener('click', () => modal.showModal());
  modal.addEventListener('click', (e) => {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close('cancel');
  });
  modal.addEventListener('close', () => console.log('Modal result:', modal.returnValue));
</script>
`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Modal title" value={title} onChange={setTitle} />
          <TextField label="Body text" value={body} onChange={setBody} />
          <TextField label="Confirm button" value={confirm} onChange={setConfirm} />
          <TextField label="Cancel button" value={cancel} onChange={setCancel} />
        </div>
      </div>
      <SnippetPreview html={html} height={170} />
      <OutputPanel label="HTML + CSS + JS snippet" value={html} downloadName="modal.html" />
      <Note>Uses the native &lt;dialog&gt; element: focus trapping, Esc-to-close and backdrop come built in. The result lands in modal.returnValue.</Note>
    </div>
  );
}
