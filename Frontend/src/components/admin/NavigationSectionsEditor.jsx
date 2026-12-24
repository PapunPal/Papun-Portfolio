import { useEffect, useState } from 'react';
import { FaArrowDown, FaArrowUp, FaEye, FaEyeSlash, FaSave } from 'react-icons/fa';
import { adminApi } from '../../lib/api';
import CollectionManager from './CollectionManager';

export default function NavigationSectionsEditor({ onToast, onChanged }) {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadSections = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getSections();
      setSections(res.sections || []);
    } catch (err) {
      onToast?.({ type: 'error', message: err.message || 'Failed to load homepage sections.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSections();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateField = (idx, key, val) => {
    setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, [key]: val } : s)));
  };

  const move = (idx, delta) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= sections.length) return;
    setSections((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const handleSaveSections = async () => {
    setSaving(true);
    try {
      const res = await adminApi.updateSections(
        sections.map(({ key, eyebrow, title, subtitle, isVisible }) => ({
          key,
          eyebrow,
          title,
          subtitle,
          isVisible,
        }))
      );
      setSections(res.sections || sections);
      onToast?.({ type: 'success', message: 'Homepage section layout saved.' });
      onChanged?.();
    } catch (err) {
      onToast?.({ type: 'error', message: err.message || 'Could not save sections.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Homepage Sections</h2>
            <p className="mt-1 text-sm text-slate-400">
              Reorder, rename headings/subtitles, or toggle visibility of sections on your public homepage.
            </p>
          </div>
          <button type="button" onClick={handleSaveSections} disabled={saving || loading} className="btn-primary self-start sm:self-auto">
            <FaSave className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save Layout'}
          </button>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-800/60" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {sections.map((sec, idx) => (
              <div
                key={sec.key}
                className={`glass-panel rounded-2xl p-4 ${!sec.isVisible ? 'opacity-65' : ''}`}
              >
                <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-center">
                  <div className="flex flex-shrink-0 items-center gap-2 lg:w-32">
                    <span className="rounded-lg border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-cyan-300">
                      {sec.key}
                    </span>
                  </div>

                  <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-3">
                    <div className="min-w-0">
                      <label className="label-text">Eyebrow</label>
                      <input
                        value={sec.eyebrow || ''}
                        onChange={(e) => updateField(idx, 'eyebrow', e.target.value)}
                        className="input-field min-w-0 !py-2"
                      />
                    </div>
                    <div className="min-w-0">
                      <label className="label-text">Section Title</label>
                      <input
                        value={sec.title || ''}
                        onChange={(e) => updateField(idx, 'title', e.target.value)}
                        className="input-field min-w-0 !py-2"
                      />
                    </div>
                    <div className="min-w-0">
                      <label className="label-text">Subtitle</label>
                      <input
                        value={sec.subtitle || ''}
                        onChange={(e) => updateField(idx, 'subtitle', e.target.value)}
                        className="input-field min-w-0 !py-2"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 self-end lg:self-center">
                    <button
                      type="button"
                      onClick={() => move(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move section up"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/50 disabled:opacity-30"
                    >
                      <FaArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(idx, 1)}
                      disabled={idx === sections.length - 1}
                      aria-label="Move section down"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/50 disabled:opacity-30"
                    >
                      <FaArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateField(idx, 'isVisible', !sec.isVisible)}
                      title={sec.isVisible ? 'Hide section' : 'Show section'}
                      aria-label={sec.isVisible ? 'Hide section' : 'Show section'}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                        sec.isVisible
                          ? 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300'
                          : 'border-slate-700 bg-slate-900 text-slate-400'
                      }`}
                    >
                      {sec.isVisible ? <FaEye className="h-3 w-3" /> : <FaEyeSlash className="h-3 w-3" />}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-slate-800 pt-8">
        <CollectionManager
          title="Navigation Links"
          description="Edit labels, anchor links, order, and CTA button in the top navigation bar."
          slug="nav-items"
          fields={[
            { name: 'label', label: 'Label', required: true, half: true, placeholder: 'Projects' },
            { name: 'href', label: 'Target URL or #Anchor', required: true, half: true, placeholder: '#projects' },
            { name: 'isCta', label: 'Highlight as primary CTA button', type: 'checkbox', half: true, defaultValue: false },
            { name: 'isPublished', label: 'Visible in navbar', type: 'checkbox', half: true, defaultValue: true },
          ]}
          renderRowTitle={(item) => item.label}
          renderRowMeta={(item) => `${item.href}${item.isCta ? ' • Primary CTA Button' : ''}`}
          onToast={onToast}
          onChanged={onChanged}
        />
      </div>
    </div>
  );
}
