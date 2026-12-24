import { useEffect, useState } from 'react';
import {
  FaArrowDown,
  FaArrowUp,
  FaEdit,
  FaEye,
  FaEyeSlash,
  FaPlus,
  FaStar,
  FaTimes,
  FaTrash,
} from 'react-icons/fa';
import { adminApi, resolveAssetUrl } from '../../lib/api';
import ConfirmModal from './ConfirmModal';
import MediaUploader from './MediaUploader';

function toFormValue(field, itemValue) {
  if (field.type === 'tags' || field.type === 'lines') {
    return Array.isArray(itemValue) ? itemValue.join(field.type === 'tags' ? ', ' : '\n') : '';
  }
  if (field.type === 'checkbox') {
    return Boolean(itemValue ?? field.defaultValue ?? false);
  }
  return itemValue ?? field.defaultValue ?? '';
}

function fromFormValue(field, value) {
  if (field.type === 'tags') {
    return String(value || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (field.type === 'lines') {
    return String(value || '')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (field.type === 'number') {
    return Number(value || 0);
  }
  if (field.type === 'checkbox') {
    return Boolean(value);
  }
  return value;
}

export default function CollectionManager({
  title,
  description,
  slug,
  fields,
  emptyLabel = 'No items yet. Add your first one to get started.',
  renderRowTitle,
  renderRowMeta,
  renderRowThumb,
  hasFeatured = false,
  onToast,
  onChanged,
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | item object
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.list(slug);
      setItems(res.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load items.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const openCreate = () => {
    const initial = {};
    fields.forEach((f) => {
      initial[f.name] = toFormValue(f, f.defaultValue);
      if (f.fileTypeField) {
        initial[f.fileTypeField] = 'image';
      }
    });
    setForm(initial);
    setFormError('');
    setEditing('new');
  };

  const openEdit = (item) => {
    const initial = {};
    fields.forEach((f) => {
      initial[f.name] = toFormValue(f, item[f.name]);
      if (f.fileTypeField) {
        initial[f.fileTypeField] = item[f.fileTypeField] || 'image';
      }
    });
    setForm(initial);
    setFormError('');
    setEditing(item);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    const payload = {};
    for (const field of fields) {
      const parsed = fromFormValue(field, form[field.name]);
      if (field.required && (!parsed || (typeof parsed === 'string' && !parsed.trim()))) {
        setFormError(`${field.label} is required.`);
        return;
      }
      payload[field.name] = parsed;
      if (field.fileTypeField) {
        payload[field.fileTypeField] = form[field.fileTypeField] || '';
      }
    }

    setSaving(true);
    try {
      if (editing === 'new') {
        await adminApi.create(slug, payload);
        onToast?.({ type: 'success', message: `${title} item added.` });
      } else {
        await adminApi.update(slug, editing.id, payload);
        onToast?.({ type: 'success', message: 'Changes saved.' });
      }
      setEditing(null);
      await load();
      onChanged?.();
    } catch (err) {
      setFormError(err.message || 'Could not save item.');
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index, delta) => {
    const nextIndex = index + delta;
    if (nextIndex < 0 || nextIndex >= items.length) return;
    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(nextIndex, 0, moved);
    setItems(reordered);

    try {
      await adminApi.reorder(
        slug,
        reordered.map((i) => i.id)
      );
      onToast?.({ type: 'success', message: 'Order saved.' });
      onChanged?.();
    } catch (err) {
      onToast?.({ type: 'error', message: err.message || 'Reorder failed.' });
      load();
    }
  };

  const handleTogglePublished = async (item) => {
    try {
      await adminApi.update(slug, item.id, { ...item, isPublished: !item.isPublished });
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, isPublished: !item.isPublished } : i))
      );
      onToast?.({
        type: 'success',
        message: !item.isPublished ? 'Published to live site.' : 'Moved to drafts (hidden publicly).',
      });
      onChanged?.();
    } catch (err) {
      onToast?.({ type: 'error', message: err.message || 'Failed to update status.' });
    }
  };

  const handleToggleFeatured = async (item) => {
    try {
      await adminApi.update(slug, item.id, { ...item, isFeatured: !item.isFeatured });
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, isFeatured: !item.isFeatured } : i))
      );
      onToast?.({
        type: 'success',
        message: !item.isFeatured ? 'Marked as featured.' : 'Removed from featured.',
      });
      onChanged?.();
    } catch (err) {
      onToast?.({ type: 'error', message: err.message || 'Failed to update featured status.' });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.remove(slug, deleteTarget.id);
      setDeleteTarget(null);
      await load();
      onToast?.({ type: 'success', message: 'Deleted permanently.' });
      onChanged?.();
    } catch (err) {
      onToast?.({ type: 'error', message: err.message || 'Delete failed.' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">{title}</h2>
          {description && <p className="mt-1 text-sm text-slate-400">{description}</p>}
        </div>
        <button type="button" onClick={openCreate} className="btn-primary self-start sm:self-auto">
          <FaPlus className="h-3.5 w-3.5" />
          Add New
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-800/60" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-950/40 p-5 text-sm text-rose-200">
          {error}{' '}
          <button type="button" onClick={load} className="ml-2 underline">
            Retry
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center">
          <p className="text-sm text-slate-400">{emptyLabel}</p>
          <button type="button" onClick={openCreate} className="btn-secondary mt-4">
            <FaPlus className="h-3 w-3" />
            Add First Item
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className={`glass-panel flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center ${
                !item.isPublished ? 'opacity-70' : ''
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-3.5">
                {renderRowThumb?.(item, resolveAssetUrl)}
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <h3
                      title={renderRowTitle(item)}
                      className="min-w-0 truncate font-display text-base font-semibold text-white"
                    >
                      {renderRowTitle(item)}
                    </h3>
                    {!item.isPublished && (
                      <span className="flex-shrink-0 rounded-full border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[10px] uppercase text-slate-300">
                        Draft
                      </span>
                    )}
                    {hasFeatured && item.isFeatured && (
                      <span className="flex-shrink-0 rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] uppercase text-amber-300">
                        Featured
                      </span>
                    )}
                  </div>
                  {renderRowMeta && (
                    <p
                      title={renderRowMeta(item)}
                      className="mt-0.5 truncate text-xs text-slate-400"
                    >
                      {renderRowMeta(item)}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-shrink-0 flex-wrap items-center gap-1.5 sm:flex-nowrap">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  title="Move up"
                  aria-label="Move up"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900 text-slate-300 hover:border-cyan-400/50 hover:text-white disabled:opacity-30"
                >
                  <FaArrowUp className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === items.length - 1}
                  title="Move down"
                  aria-label="Move down"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900 text-slate-300 hover:border-cyan-400/50 hover:text-white disabled:opacity-30"
                >
                  <FaArrowDown className="h-3 w-3" />
                </button>

                {hasFeatured && (
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(item)}
                    title={item.isFeatured ? 'Unfeature' : 'Mark as featured'}
                    aria-label={item.isFeatured ? 'Unfeature' : 'Mark as featured'}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                      item.isFeatured
                        ? 'border-amber-400/40 bg-amber-400/15 text-amber-300'
                        : 'border-slate-700/80 bg-slate-900 text-slate-400 hover:text-amber-300'
                    }`}
                  >
                    <FaStar className="h-3 w-3" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleTogglePublished(item)}
                  title={item.isPublished ? 'Unpublish (hide from site)' : 'Publish to site'}
                  aria-label={item.isPublished ? 'Unpublish' : 'Publish'}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                    item.isPublished
                      ? 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300'
                      : 'border-slate-700/80 bg-slate-900 text-slate-400 hover:text-emerald-300'
                  }`}
                >
                  {item.isPublished ? (
                    <FaEye className="h-3 w-3" />
                  ) : (
                    <FaEyeSlash className="h-3 w-3" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  title="Edit"
                  aria-label="Edit"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900 text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200"
                >
                  <FaEdit className="h-3 w-3" />
                </button>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  title="Delete"
                  aria-label="Delete"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/25"
                >
                  <FaTrash className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Editor Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => !saving && setEditing(null)}
        >
          <div
            className="glass-panel flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl shadow-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-5 py-4 sm:px-6">
              <h3 className="min-w-0 truncate font-display text-xl font-bold text-white">
                {editing === 'new' ? `Add ${title}` : `Edit ${title}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                disabled={saving}
                aria-label="Close modal"
                className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
              >
                <FaTimes className="h-3.5 w-3.5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="min-w-0 flex-1 space-y-4 overflow-y-auto overflow-x-hidden px-5 py-5 sm:px-6">
              <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                {fields.map((field) => {
                  const spanClass = field.half ? 'min-w-0' : 'min-w-0 sm:col-span-2';

                  if (field.type === 'upload') {
                    return (
                      <div key={field.name} className={spanClass}>
                        <MediaUploader
                          label={field.label}
                          value={form[field.name]}
                          fileType={field.fileTypeField ? form[field.fileTypeField] : undefined}
                          purpose={field.purpose || 'image'}
                          helperText={field.helperText}
                          onUploaded={(file) =>
                            setForm((prev) => ({
                              ...prev,
                              [field.name]: file.url,
                              ...(field.fileTypeField ? { [field.fileTypeField]: file.fileType } : {}),
                            }))
                          }
                          onRemove={() =>
                            setForm((prev) => ({
                              ...prev,
                              [field.name]: '',
                              ...(field.fileTypeField ? { [field.fileTypeField]: '' } : {}),
                            }))
                          }
                          onError={(msg) => setFormError(msg)}
                        />
                      </div>
                    );
                  }

                  if (field.type === 'checkbox') {
                    return (
                      <label
                        key={field.name}
                        className={`${spanClass} flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-200`}
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(form[field.name])}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, [field.name]: e.target.checked }))
                          }
                          className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-cyan-400 focus:ring-cyan-400"
                        />
                        {field.label}
                      </label>
                    );
                  }

                  if (field.type === 'textarea' || field.type === 'lines') {
                    return (
                      <div key={field.name} className={spanClass}>
                        <label htmlFor={`field-${field.name}`} className="label-text">
                          {field.label}
                          {field.required && <span className="ml-1 text-rose-400">*</span>}
                        </label>
                        <textarea
                          id={`field-${field.name}`}
                          rows={field.rows || 3}
                          value={form[field.name] ?? ''}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, [field.name]: e.target.value }))
                          }
                          placeholder={field.placeholder}
                          className="input-field resize-y"
                        />
                        {field.helperText && (
                          <p className="mt-1 text-xs text-slate-500">{field.helperText}</p>
                        )}
                      </div>
                    );
                  }

                  if (field.type === 'select') {
                    return (
                      <div key={field.name} className={spanClass}>
                        <label htmlFor={`field-${field.name}`} className="label-text">
                          {field.label}
                        </label>
                        <select
                          id={`field-${field.name}`}
                          value={form[field.name] ?? ''}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, [field.name]: e.target.value }))
                          }
                          className="input-field"
                        >
                          {field.options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  }

                  return (
                    <div key={field.name} className={spanClass}>
                      <label htmlFor={`field-${field.name}`} className="label-text">
                        {field.label}
                        {field.required && <span className="ml-1 text-rose-400">*</span>}
                      </label>
                      <input
                        id={`field-${field.name}`}
                        type={field.type === 'number' ? 'number' : 'text'}
                        min={field.min}
                        max={field.max}
                        value={form[field.name] ?? ''}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, [field.name]: e.target.value }))
                        }
                        placeholder={field.placeholder}
                        className="input-field"
                      />
                      {field.helperText && (
                        <p className="mt-1 text-xs text-slate-500">{field.helperText}</p>
                      )}
                    </div>
                  );
                })}
              </div>

              {formError && (
                <p role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-3.5 py-2.5 text-sm text-rose-200">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2.5 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  disabled={saving}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : editing === 'new' ? 'Create' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete item permanently?"
        description={`Are you sure you want to delete "${
          deleteTarget ? renderRowTitle(deleteTarget) : ''
        }"? This cannot be undone.`}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
