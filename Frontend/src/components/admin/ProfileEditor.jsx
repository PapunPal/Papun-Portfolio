import { useEffect, useState } from 'react';
import { FaPlus, FaSave, FaTrash } from 'react-icons/fa';
import { adminApi } from '../../lib/api';
import MediaUploader from './MediaUploader';

export default function ProfileEditor({ onToast, onChanged }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [bioText, setBioText] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getProfile();
      setProfile(res.profile);
      setBioText((res.profile?.aboutParagraphs || []).join('\n\n'));
    } catch (err) {
      setError(err.message || 'Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const update = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const updateStat = (index, key, value) => {
    setProfile((prev) => {
      const stats = [...(prev.stats || [])];
      stats[index] = { ...stats[index], [key]: value };
      return { ...prev, stats };
    });
  };

  const addStat = () => {
    setProfile((prev) => ({
      ...prev,
      stats: [...(prev.stats || []), { value: '', label: '' }],
    }));
  };

  const removeStat = (index) => {
    setProfile((prev) => ({
      ...prev,
      stats: (prev.stats || []).filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!profile.fullName?.trim() || !profile.headline?.trim()) {
      setError('Full name and headline are required.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const payload = {
        ...profile,
        aboutParagraphs: bioText
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
        stats: (profile.stats || []).filter((s) => s.label?.trim() && s.value?.trim()),
      };
      const res = await adminApi.updateProfile(payload);
      setProfile(res.profile);
      setBioText((res.profile?.aboutParagraphs || []).join('\n\n'));
      onToast?.({ type: 'success', message: 'Profile & resume saved to live site.' });
      onChanged?.();
    } catch (err) {
      setError(err.message || 'Failed to save profile.');
      onToast?.({ type: 'error', message: err.message || 'Failed to save profile.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-800/60" />
        ))}
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="rounded-2xl border border-rose-500/40 bg-rose-950/40 p-5 text-sm text-rose-200">
        {error || 'Profile could not be loaded.'}
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="min-w-0 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Profile &amp; Resume</h2>
          <p className="mt-1 text-sm text-slate-400">
            Update your identity, bio, photos, resume/CV, contact info, stats, and SEO metadata.
          </p>
        </div>
        <button type="submit" disabled={saving} className="btn-primary self-start sm:self-auto">
          <FaSave className="h-3.5 w-3.5" />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* Identity */}
      <div className="glass-panel space-y-4 rounded-2xl p-6">
        <h3 className="font-display text-lg font-semibold text-white">Identity &amp; Hero</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-brand" className="label-text">
              Navbar Brand Name *
            </label>
            <input
              id="prof-brand"
              value={profile.brandName || ''}
              onChange={(e) => update('brandName', e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div>
            <label htmlFor="prof-name" className="label-text">
              Full Name *
            </label>
            <input
              id="prof-name"
              value={profile.fullName || ''}
              onChange={(e) => update('fullName', e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="prof-headline" className="label-text">
              Headline / Role *
            </label>
            <input
              id="prof-headline"
              value={profile.headline || ''}
              onChange={(e) => update('headline', e.target.value)}
              className="input-field"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="prof-subheadline" className="label-text">
              Hero Summary
            </label>
            <textarea
              id="prof-subheadline"
              rows={2}
              value={profile.subheadline || ''}
              onChange={(e) => update('subheadline', e.target.value)}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="prof-badge" className="label-text">
              Availability Badge (leave blank to hide)
            </label>
            <input
              id="prof-badge"
              value={profile.availabilityBadge || ''}
              onChange={(e) => update('availabilityBadge', e.target.value)}
              placeholder="Open to full-time roles & collaborations"
              className="input-field"
            />
          </div>
        </div>
      </div>

      {/* Media & Resume */}
      <div className="glass-panel min-w-0 space-y-5 rounded-2xl p-5 sm:p-6">
        <h3 className="font-display text-lg font-semibold text-white">Photos &amp; Resume/CV</h3>
        <div className="grid min-w-0 gap-6 lg:grid-cols-2">
          <div className="min-w-0">
            <MediaUploader
              label="Hero Photo"
              value={profile.heroImageUrl}
              purpose="image"
              onUploaded={(file) => update('heroImageUrl', file.url)}
              onRemove={() => update('heroImageUrl', '')}
              onError={(msg) => onToast?.({ type: 'error', message: msg })}
            />
          </div>
          <div className="min-w-0">
            <MediaUploader
              label="About Portrait Photo"
              value={profile.aboutImageUrl}
              purpose="image"
              onUploaded={(file) => update('aboutImageUrl', file.url)}
              onRemove={() => update('aboutImageUrl', '')}
              onError={(msg) => onToast?.({ type: 'error', message: msg })}
            />
          </div>
        </div>

        <div className="min-w-0 space-y-4 border-t border-slate-800 pt-5">
          <MediaUploader
            label="Resume / CV Upload (PDF)"
            value={profile.resumeUrl}
            fileType={profile.resumeUrl?.split('?')[0].toLowerCase().endsWith('.pdf') ? 'pdf' : undefined}
            purpose="resume"
            helperText="Upload a PDF (up to 10 MB) or paste an external link below."
            onUploaded={(file) => {
              update('resumeUrl', file.url);
              update('resumeFilename', file.originalName || 'resume.pdf');
            }}
            onRemove={() => {
              update('resumeUrl', '');
              update('resumeFilename', '');
            }}
            onError={(msg) => onToast?.({ type: 'error', message: msg })}
          />
          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="prof-resume-url" className="label-text">
                Or External Resume URL
              </label>
              <input
                id="prof-resume-url"
                value={profile.resumeUrl || ''}
                onChange={(e) => update('resumeUrl', e.target.value)}
                placeholder="https://drive.google.com/..."
                title={profile.resumeUrl || undefined}
                className="input-field min-w-0"
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="prof-resume-name" className="label-text">
                Download Filename
              </label>
              <input
                id="prof-resume-name"
                value={profile.resumeFilename || ''}
                onChange={(e) => update('resumeFilename', e.target.value)}
                placeholder="Papun_Pal_Resume.pdf"
                title={profile.resumeFilename || undefined}
                className="input-field min-w-0"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bio */}
      <div className="glass-panel space-y-4 rounded-2xl p-6">
        <h3 className="font-display text-lg font-semibold text-white">About Story</h3>
        <div>
          <label htmlFor="prof-bio" className="label-text">
            About Paragraphs (separate paragraphs with a blank line)
          </label>
          <textarea
            id="prof-bio"
            rows={7}
            value={bioText}
            onChange={(e) => setBioText(e.target.value)}
            className="input-field resize-y"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-coursework" className="label-text">
              Key Coursework
            </label>
            <input
              id="prof-coursework"
              value={profile.coursework || ''}
              onChange={(e) => update('coursework', e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="prof-interests" className="label-text">
              Beyond Code / Interests
            </label>
            <input
              id="prof-interests"
              value={profile.interests || ''}
              onChange={(e) => update('interests', e.target.value)}
              className="input-field"
            />
          </div>
        </div>
      </div>

      {/* Contact & Footer */}
      <div className="glass-panel min-w-0 space-y-4 rounded-2xl p-5 sm:p-6">
        <h3 className="font-display text-lg font-semibold text-white">Contact &amp; Footer</h3>
        <div className="grid min-w-0 gap-4 sm:grid-cols-3">
          <div className="min-w-0">
            <label htmlFor="prof-email" className="label-text">
              Public Email
            </label>
            <input
              id="prof-email"
              type="email"
              value={profile.email || ''}
              onChange={(e) => update('email', e.target.value)}
              className="input-field min-w-0"
            />
          </div>
          <div className="min-w-0">
            <label htmlFor="prof-phone" className="label-text">
              Phone
            </label>
            <input
              id="prof-phone"
              value={profile.phone || ''}
              onChange={(e) => update('phone', e.target.value)}
              className="input-field min-w-0"
            />
          </div>
          <div className="min-w-0">
            <label htmlFor="prof-location" className="label-text">
              Location
            </label>
            <input
              id="prof-location"
              value={profile.location || ''}
              onChange={(e) => update('location', e.target.value)}
              className="input-field min-w-0"
            />
          </div>
        </div>
        <div className="min-w-0">
          <label htmlFor="prof-footer" className="label-text">
            Footer Tagline
          </label>
          <input
            id="prof-footer"
            value={profile.footerTagline || ''}
            onChange={(e) => update('footerTagline', e.target.value)}
            className="input-field min-w-0"
          />
        </div>
      </div>

      {/* Hero Stats */}
      <div className="glass-panel min-w-0 space-y-4 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-white">Highlight Stats</h3>
          {(profile.stats || []).length < 6 && (
            <button type="button" onClick={addStat} className="btn-secondary !px-3 !py-1.5 !text-xs">
              <FaPlus className="h-3 w-3" />
              Add Stat
            </button>
          )}
        </div>
        <div className="grid min-w-0 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {(profile.stats || []).map((st, idx) => (
            <div key={idx} className="flex min-w-0 items-end gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="w-20 flex-shrink-0">
                <label className="label-text">Value</label>
                <input
                  value={st.value || ''}
                  onChange={(e) => updateStat(idx, 'value', e.target.value)}
                  placeholder="10+"
                  className="input-field !px-2.5 !py-1.5"
                />
              </div>
              <div className="min-w-0 flex-1">
                <label className="label-text">Label</label>
                <input
                  value={st.label || ''}
                  onChange={(e) => updateStat(idx, 'label', e.target.value)}
                  placeholder="Projects"
                  className="input-field min-w-0 !px-2.5 !py-1.5"
                />
              </div>
              <button
                type="button"
                onClick={() => removeStat(idx)}
                aria-label="Remove stat"
                className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-300"
              >
                <FaTrash className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* SEO */}
      <div className="glass-panel space-y-4 rounded-2xl p-6">
        <h3 className="font-display text-lg font-semibold text-white">SEO Metadata</h3>
        <div className="grid gap-4">
          <div>
            <label htmlFor="prof-seo-title" className="label-text">
              Browser Tab / SEO Title
            </label>
            <input
              id="prof-seo-title"
              value={profile.seoTitle || ''}
              onChange={(e) => update('seoTitle', e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="prof-seo-desc" className="label-text">
              Meta Description
            </label>
            <textarea
              id="prof-seo-desc"
              rows={2}
              value={profile.seoDescription || ''}
              onChange={(e) => update('seoDescription', e.target.value)}
              className="input-field"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="btn-primary !px-6 !py-3">
          <FaSave className="h-3.5 w-3.5" />
          {saving ? 'Saving...' : 'Save Profile Changes'}
        </button>
      </div>
    </form>
  );
}
