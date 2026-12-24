import { useRef, useState } from 'react';
import { FaExternalLinkAlt, FaFilePdf, FaTrash, FaUpload } from 'react-icons/fa';
import { adminApi, resolveAssetUrl } from '../../lib/api';

function extractDisplayName(value) {
  if (!value || typeof value !== 'string') return '';
  try {
    const clean = value.split('?')[0].split('#')[0];
    const parts = clean.split('/').filter(Boolean);
    return decodeURIComponent(parts[parts.length - 1] || value);
  } catch {
    return value;
  }
}

export default function MediaUploader({
  label,
  value,
  fileType,
  purpose = 'image',
  accept,
  helperText,
  onUploaded,
  onRemove,
  onError,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const effectiveAccept =
    accept ||
    (purpose === 'resume'
      ? 'application/pdf,.pdf'
      : purpose === 'certificate'
        ? 'image/jpeg,image/png,image/webp,image/avif,application/pdf,.pdf'
        : 'image/jpeg,image/png,image/webp,image/avif');

  const isPdf =
    fileType === 'pdf' ||
    (typeof value === 'string' && value.split('?')[0].toLowerCase().endsWith('.pdf'));
  const resolved = resolveAssetUrl(value);
  const displayName = extractDisplayName(value);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const maxBytes = purpose === 'image' ? 5 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      onError?.(`File is too large. Maximum size is ${purpose === 'image' ? '5' : '10'} MB.`);
      return;
    }

    setUploading(true);
    try {
      const res = await adminApi.uploadFile(file, purpose);
      onUploaded?.(res.file);
    } catch (err) {
      onError?.(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-w-0 w-full space-y-2">
      {label && <span className="label-text">{label}</span>}

      <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
        {value ? (
          <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
            {isPdf ? (
              <div className="flex h-24 w-24 flex-shrink-0 flex-col items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300">
                <FaFilePdf className="h-8 w-8" />
                <span className="mt-1 font-mono text-[10px] uppercase">PDF</span>
              </div>
            ) : (
              <img
                src={resolved}
                alt={label || 'Uploaded preview'}
                className="h-24 w-24 flex-shrink-0 rounded-xl border border-slate-700/80 bg-slate-900 object-cover"
              />
            )}

            <div className="min-w-0 flex-1 space-y-2.5 overflow-hidden">
              <div className="min-w-0 space-y-0.5">
                {displayName && displayName !== value && (
                  <p
                    title={displayName}
                    className="truncate text-xs font-medium text-slate-100"
                  >
                    {displayName}
                  </p>
                )}
                <p
                  title={value}
                  className="truncate font-mono text-[11px] text-slate-400"
                >
                  {value}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={uploading}
                  className="btn-secondary !px-3 !py-1.5 !text-xs"
                >
                  <FaUpload className="h-3 w-3" />
                  {uploading ? 'Uploading...' : 'Replace'}
                </button>
                <a
                  href={resolved}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary !px-3 !py-1.5 !text-xs"
                >
                  <FaExternalLinkAlt className="h-2.5 w-2.5" />
                  Preview
                </a>
                <button
                  type="button"
                  onClick={onRemove}
                  disabled={uploading}
                  className="btn-danger !px-3 !py-1.5 !text-xs"
                >
                  <FaTrash className="h-3 w-3" />
                  Remove
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 py-4 text-center">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="btn-secondary !px-4 !py-2 !text-xs"
            >
              <FaUpload className="h-3 w-3 text-cyan-400" />
              {uploading ? 'Uploading...' : `Upload ${purpose === 'resume' ? 'Resume PDF' : 'File'}`}
            </button>
            <p className="text-xs text-slate-500">
              {helperText ||
                (purpose === 'resume'
                  ? 'PDF up to 10 MB'
                  : purpose === 'certificate'
                    ? 'JPG, PNG, WebP, AVIF, or PDF up to 10 MB'
                    : 'JPG, PNG, WebP, or AVIF up to 5 MB')}
            </p>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept={effectiveAccept}
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </div>
  );
}
