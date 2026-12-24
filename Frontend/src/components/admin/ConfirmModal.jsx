import { FaExclamationTriangle } from 'react-icons/fa';

export default function ConfirmModal({
  open,
  title = 'Delete permanently?',
  description = 'This action cannot be undone.',
  confirmLabel = 'Delete Permanently',
  busy = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={busy ? undefined : onCancel}
    >
      <div
        className="glass-panel w-full max-w-md rounded-2xl p-6 shadow-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/15 text-rose-300">
            <FaExclamationTriangle className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 id="confirm-modal-title" className="break-words font-display text-lg font-bold text-white">
              {title}
            </h3>
            <p className="mt-1.5 break-words text-sm leading-relaxed text-slate-300">{description}</p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <button type="button" onClick={onCancel} disabled={busy} className="btn-secondary !py-2">
            Cancel
          </button>
          <button type="button" onClick={onConfirm} disabled={busy} className="btn-danger !py-2">
            {busy ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
