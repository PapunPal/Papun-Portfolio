import { FaCheckCircle, FaExclamationCircle, FaTimes } from 'react-icons/fa';

export default function Toast({ toast, onDismiss }) {
  if (!toast?.message) return null;
  const isError = toast.type === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 left-4 right-4 z-[60] flex max-w-sm items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm shadow-panel backdrop-blur-xl sm:bottom-5 sm:left-auto sm:right-5 sm:w-full ${
        isError
          ? 'border-rose-500/40 bg-rose-950/90 text-rose-100'
          : 'border-emerald-400/35 bg-slate-900/95 text-emerald-100'
      }`}
    >
      {isError ? (
        <FaExclamationCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-rose-400" />
      ) : (
        <FaCheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" />
      )}
      <p className="min-w-0 flex-1 break-words leading-snug">{toast.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-slate-400 hover:text-white"
      >
        <FaTimes className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
