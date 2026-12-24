import {
  createContext, useCallback, useContext, useRef, useState,
  type DragEvent, type ReactNode,
} from 'react';
import { Check, Copy, Download, Loader2, UploadCloud, X } from 'lucide-react';
import { copyText, formatBytes } from '../../lib/utils';

/* ---------- Toast ---------- */
const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<{ id: number; msg: string }[]>([]);
  const push = useCallback((msg: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-5 left-1/2 z-[90] flex -translate-x-1/2 flex-col items-center gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="flex items-center gap-2 rounded-xl bg-[#14141a] px-4 py-2 text-sm font-medium text-white shadow-lg dark:bg-white dark:text-[#14141a]">
            <Check className="h-4 w-4 text-emerald-400" /> {t.msg}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- Buttons ---------- */
export function CopyButton({ text, label = 'Copy', className = '' }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const toast = useToast();
  return (
    <button
      type="button"
      disabled={!text}
      onClick={async () => {
        if (await copyText(text)) { setCopied(true); toast('Copied to clipboard'); setTimeout(() => setCopied(false), 1600); }
        else toast('Copy failed — select and copy manually');
      }}
      className={`btn-secondary ${className}`}
    >
      {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
      {copied ? 'Copied' : label}
    </button>
  );
}

export function DownloadButton({ onClick, label = 'Download', disabled, className = '' }: {
  onClick: () => void; label?: string; disabled?: boolean; className?: string;
}) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={`btn-primary ${className}`}>
      <Download className="h-4 w-4" /> {label}
    </button>
  );
}

export function LoadingSpinner({ label = 'Working…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-2" role="status">
      <Loader2 className="h-5 w-5 animate-spin" /> {label}
    </div>
  );
}

/* ---------- Dropzone ---------- */
export function Dropzone({ accept, multiple = false, onFiles, hint, compact = false }: {
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  hint?: string;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [warn, setWarn] = useState('');
  const toast = useToast();

  const handle = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const files = Array.from(list);
    const big = files.filter((f) => f.size > 50 * 1024 * 1024);
    if (big.length) {
      const msg = `${big.map((f) => `${f.name} (${formatBytes(f.size)})`).join(', ')} exceed${big.length > 1 ? '' : 's'} 50MB — processing may be slow or run out of memory.`;
      setWarn(msg);
      toast('Large file warning');
    } else setWarn('');
    onFiles(multiple ? files : [files[0]]);
  };

  const onDrop = (e: DragEvent) => { e.preventDefault(); setOver(false); handle(e.dataTransfer.files); };

  return (
    <div>
      <div
        role="button" tabIndex={0}
        aria-label="Upload files"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inputRef.current?.click(); } }}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed text-center transition ${
          compact ? 'px-4 py-6' : 'px-6 py-12'
        } ${over ? 'border-violet-500 bg-violet-500/10' : 'border-neutral-300 hover:border-violet-400 hover:bg-violet-50/50 dark:border-white/15 dark:hover:border-violet-400/50 dark:hover:bg-violet-400/5'}`}
      >
        <UploadCloud className="h-9 w-9 text-violet-600 dark:text-violet-400" />
        <p className="font-semibold">Drop {multiple ? 'files' : 'a file'} here, or click to browse</p>
        <p className="text-sm text-muted-2">{hint ?? 'Processed locally — nothing is uploaded.'}</p>
        <input ref={inputRef} type="file" accept={accept} multiple={multiple} className="hidden"
          onChange={(e) => { handle(e.target.files); e.target.value = ''; }} />
      </div>
      {warn && (
        <p className="mt-2 flex items-start gap-1 text-sm text-amber-600 dark:text-amber-400">
          <X className="mt-0.5 h-4 w-4 shrink-0" /> {warn}
        </p>
      )}
    </div>
  );
}
