import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaAward,
  FaBars,
  FaBriefcase,
  FaCertificate,
  FaCode,
  FaCompass,
  FaExternalLinkAlt,
  FaFilePdf,
  FaGraduationCap,
  FaHome,
  FaInbox,
  FaLayerGroup,
  FaQuoteLeft,
  FaShareAlt,
  FaShieldAlt,
  FaSignOutAlt,
  FaTimes,
  FaUserCircle,
} from 'react-icons/fa';
import { adminApi, authApi } from '../lib/api';
import Toast from '../components/admin/Toast';
import ProfileEditor from '../components/admin/ProfileEditor';
import CollectionManager from '../components/admin/CollectionManager';
import NavigationSectionsEditor from '../components/admin/NavigationSectionsEditor';
import InboxPanel from '../components/admin/InboxPanel';
import SecurityPanel from '../components/admin/SecurityPanel';

const NAV_GROUPS = [
  { id: 'overview', label: 'Overview', icon: FaHome },
  { id: 'profile', label: 'Profile & Resume', icon: FaUserCircle },
  { id: 'projects', label: 'Projects', icon: FaLayerGroup },
  { id: 'skills', label: 'Skills & Tools', icon: FaCode },
  { id: 'experience', label: 'Work Experience', icon: FaBriefcase },
  { id: 'education', label: 'Education', icon: FaGraduationCap },
  { id: 'certificates', label: 'Certificates', icon: FaCertificate },
  { id: 'achievements', label: 'Achievements', icon: FaAward },
  { id: 'testimonials', label: 'Testimonials', icon: FaQuoteLeft },
  { id: 'socials', label: 'Social Links', icon: FaShareAlt },
  { id: 'navigation', label: 'Nav & Sections', icon: FaCompass },
  { id: 'inbox', label: 'Inbox & Signups', icon: FaInbox },
  { id: 'security', label: 'Security', icon: FaShieldAlt },
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [checking, setChecking] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (t) => {
    setToast(t);
    setTimeout(() => {
      setToast((curr) => (curr === t ? null : curr));
    }, 3500);
  };

  const refreshSummary = async () => {
    try {
      const s = await adminApi.summary();
      setSummary(s);
    } catch {
      // Ignored during logout
    }
  };

  const refreshSession = async () => {
    const me = await authApi.me();
    setAdmin(me.user);
    setSessions(me.activeSessions || []);
  };

  useEffect(() => {
    document.title = 'Admin Dashboard — Portfolio CMS';
    let mounted = true;
    (async () => {
      try {
        const me = await authApi.me();
        if (!mounted) return;
        setAdmin(me.user);
        setSessions(me.activeSessions || []);
        const s = await adminApi.summary();
        if (!mounted) return;
        setSummary(s);
      } catch {
        if (mounted) navigate('/admin/login', { replace: true });
      } finally {
        if (mounted) setChecking(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } finally {
      navigate('/admin/login', { replace: true });
    }
  };

  const selectTab = (id) => {
    setActiveTab(id);
    setMobileNavOpen(false);
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060910] text-sm text-slate-400">
        Verifying session...
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  Welcome back, {admin?.displayName?.split(' ')[0] || 'Admin'}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Changes you save here publish instantly to your live portfolio.
                </p>
              </div>
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary self-start sm:self-auto"
              >
                View Live Site
                <FaExternalLinkAlt className="h-3 w-3" />
              </a>
            </div>

            {summary && (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: 'Projects',
                    value: summary.projects.published,
                    sub: `${summary.featuredProjects} featured • ${summary.projects.drafts} drafts`,
                    tab: 'projects',
                    accent: 'text-cyan-300',
                  },
                  {
                    label: 'Skills & Tools',
                    value: summary.skills.published,
                    sub: `${summary.skills.drafts} drafts`,
                    tab: 'skills',
                    accent: 'text-emerald-300',
                  },
                  {
                    label: 'Certificates',
                    value: summary.certificates.published,
                    sub: `${summary.certificates.drafts} drafts`,
                    tab: 'certificates',
                    accent: 'text-amber-300',
                  },
                  {
                    label: 'Inbox Messages',
                    value: summary.unreadMessages,
                    sub: `${summary.totalMessages} total • ${summary.totalSubscribers} subscribers`,
                    tab: 'inbox',
                    accent: 'text-rose-300',
                  },
                ].map((card) => (
                  <button
                    key={card.label}
                    type="button"
                    onClick={() => selectTab(card.tab)}
                    className="glass-panel-hover rounded-2xl p-5 text-left"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      {card.label}
                    </p>
                    <p className={`mt-2 font-display text-3xl font-bold ${card.accent}`}>
                      {card.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
                  </button>
                ))}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: 'Update Profile & Resume', desc: 'Edit bio, photos, resume PDF, contact info', tab: 'profile' },
                { label: 'Add or Reorder Projects', desc: 'Upload screenshots, set featured projects', tab: 'projects' },
                { label: 'Manage Certificates', desc: 'Upload PDF or image certificates & links', tab: 'certificates' },
                { label: 'Experience & Education', desc: 'Keep your timeline current and ordered', tab: 'experience' },
                { label: 'Customize Homepage', desc: 'Rename navbar links & reorder sections', tab: 'navigation' },
                { label: 'Account Security', desc: 'Change password and manage sessions', tab: 'security' },
              ].map((item) => (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => selectTab(item.tab)}
                  className="glass-panel-hover rounded-2xl p-5 text-left"
                >
                  <h3 className="font-display text-base font-semibold text-white">{item.label}</h3>
                  <p className="mt-1 text-xs text-slate-400">{item.desc}</p>
                </button>
              ))}
            </div>

            {summary && !summary.smtpConfigured && (
              <div className="break-words rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
                <strong className="font-semibold text-amber-200">Note:</strong> Email notifications
                (SMTP) are not configured in <code className="font-mono">Backend/.env</code>. Contact
                form messages are still safely saved in your database and visible under{' '}
                <button type="button" onClick={() => selectTab('inbox')} className="underline">
                  Inbox &amp; Signups
                </button>
                .
              </div>
            )}
          </div>
        );

      case 'profile':
        return <ProfileEditor onToast={showToast} onChanged={refreshSummary} />;

      case 'projects':
        return (
          <CollectionManager
            title="Projects"
            description="Add, edit, reorder, publish, feature, and upload images for your portfolio projects."
            slug="projects"
            hasFeatured
            onToast={showToast}
            onChanged={refreshSummary}
            renderRowThumb={(item, resolve) =>
              item.imageUrl ? (
                <img
                  src={resolve(item.imageUrl)}
                  alt={item.title}
                  className="h-14 w-20 flex-shrink-0 rounded-xl border border-slate-700/80 object-cover"
                />
              ) : (
                <div className="flex h-14 w-20 flex-shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 font-mono text-[10px] text-slate-500">
                  NO IMG
                </div>
              )
            }
            renderRowTitle={(item) => item.title}
            renderRowMeta={(item) =>
              [item.category, item.role, (item.technologies || []).slice(0, 4).join(', ')]
                .filter(Boolean)
                .join(' • ')
            }
            fields={[
              { name: 'title', label: 'Project Title', required: true, placeholder: 'Color Picker Extension' },
              { name: 'category', label: 'Category', half: true, defaultValue: 'Web App', placeholder: 'Full-Stack, React App, Utility...' },
              { name: 'role', label: 'Your Role', half: true, placeholder: 'Full-Stack Developer' },
              { name: 'startDate', label: 'Start Date', half: true, placeholder: 'Jan 2025' },
              { name: 'endDate', label: 'End Date', half: true, placeholder: 'Mar 2025' },
              { name: 'shortDescription', label: 'Short Summary (card preview)', type: 'textarea', rows: 2 },
              { name: 'description', label: 'Full Description (modal view)', type: 'textarea', rows: 4 },
              { name: 'technologies', label: 'Technologies (comma-separated)', type: 'tags', placeholder: 'React.js, Node.js, SQLite' },
              { name: 'imageUrl', label: 'Cover Image', type: 'upload', purpose: 'image' },
              { name: 'githubUrl', label: 'GitHub / Source URL', half: true, placeholder: 'https://github.com/...' },
              { name: 'liveUrl', label: 'Live Demo URL', half: true, placeholder: 'https://...' },
              { name: 'isFeatured', label: 'Featured project (spotlight at top)', type: 'checkbox', half: true, defaultValue: false },
              { name: 'isPublished', label: 'Published (visible on live site)', type: 'checkbox', half: true, defaultValue: true },
            ]}
          />
        );

      case 'skills':
        return (
          <CollectionManager
            title="Skills & Tools"
            description="Organize your programming languages, frameworks, developer tools, and proficiency."
            slug="skills"
            onToast={showToast}
            onChanged={refreshSummary}
            renderRowTitle={(item) => item.title}
            renderRowMeta={(item) => `${item.category} • ${item.proficiency}%`}
            fields={[
              { name: 'title', label: 'Skill or Tool Name', required: true, half: true, placeholder: 'React.js' },
              { name: 'category', label: 'Category', half: true, defaultValue: 'Technical', placeholder: 'Languages, Frontend, Backend, Tools' },
              { name: 'proficiency', label: 'Proficiency (0–100)', type: 'number', min: 0, max: 100, half: true, defaultValue: 80 },
              { name: 'link', label: 'Reference / Credential Link', half: true, placeholder: 'https://...' },
              { name: 'description', label: 'Short Description', type: 'textarea', rows: 2 },
              { name: 'isPublished', label: 'Published (visible on live site)', type: 'checkbox', defaultValue: true },
            ]}
          />
        );

      case 'experience':
        return (
          <CollectionManager
            title="Work Experience"
            description="Manage internships, jobs, freelance work, and structured training programs."
            slug="experiences"
            onToast={showToast}
            onChanged={refreshSummary}
            renderRowTitle={(item) => `${item.role} — ${item.company}`}
            renderRowMeta={(item) =>
              [
                item.employmentType,
                `${item.startDate || '—'} – ${item.isCurrent ? 'Present' : item.endDate || '—'}`,
                item.location,
              ]
                .filter(Boolean)
                .join(' • ')
            }
            fields={[
              { name: 'role', label: 'Role / Title', required: true, half: true },
              { name: 'company', label: 'Company / Organization', required: true, half: true },
              { name: 'employmentType', label: 'Type', half: true, placeholder: 'Internship, Full-time, Freelance' },
              { name: 'location', label: 'Location', half: true, placeholder: 'Remote / Kolkata' },
              { name: 'startDate', label: 'Start Date', half: true, placeholder: 'Oct 2024' },
              { name: 'endDate', label: 'End Date', half: true, placeholder: 'Nov 2024' },
              { name: 'isCurrent', label: 'I currently work here', type: 'checkbox', half: true, defaultValue: false },
              { name: 'isPublished', label: 'Published (visible on live site)', type: 'checkbox', half: true, defaultValue: true },
              { name: 'companyUrl', label: 'Company / Verification URL', placeholder: 'https://...' },
              { name: 'description', label: 'Overview', type: 'textarea', rows: 3 },
              { name: 'highlights', label: 'Key Highlights (one per line)', type: 'lines', rows: 4 },
            ]}
          />
        );

      case 'education':
        return (
          <CollectionManager
            title="Education"
            description="Manage degrees, institutions, dates, and academic coursework notes."
            slug="education"
            onToast={showToast}
            onChanged={refreshSummary}
            renderRowTitle={(item) => item.degree}
            renderRowMeta={(item) =>
              [item.institution, [item.startDate, item.endDate].filter(Boolean).join('–'), item.grade]
                .filter(Boolean)
                .join(' • ')
            }
            fields={[
              { name: 'degree', label: 'Degree / Program', required: true, half: true },
              { name: 'institution', label: 'Institution', required: true, half: true },
              { name: 'fieldOfStudy', label: 'Field of Study', half: true },
              { name: 'location', label: 'Location', half: true },
              { name: 'startDate', label: 'Start Year', half: true, placeholder: '2021' },
              { name: 'endDate', label: 'End Year', half: true, placeholder: '2025' },
              { name: 'grade', label: 'Grade / CGPA (Optional)', half: true },
              { name: 'isPublished', label: 'Published (visible on live site)', type: 'checkbox', half: true, defaultValue: true },
              { name: 'description', label: 'Description / Coursework', type: 'textarea', rows: 3 },
            ]}
          />
        );

      case 'certificates':
        return (
          <CollectionManager
            title="Certificates"
            description="Upload certificate images or PDFs, add issuers, dates, and verification links."
            slug="certificates"
            onToast={showToast}
            onChanged={refreshSummary}
            renderRowThumb={(item, resolve) =>
              item.fileUrl && item.fileType !== 'pdf' && !item.fileUrl.toLowerCase().endsWith('.pdf') ? (
                <img
                  src={resolve(item.fileUrl)}
                  alt={item.title}
                  className="h-14 w-20 flex-shrink-0 rounded-xl border border-slate-700/80 object-cover"
                />
              ) : (
                <div className="flex h-14 w-20 flex-shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300">
                  <FaFilePdf className="h-5 w-5" />
                </div>
              )
            }
            renderRowTitle={(item) => item.title}
            renderRowMeta={(item) =>
              [item.issuer, item.issueDate, item.fileType?.toUpperCase()].filter(Boolean).join(' • ')
            }
            fields={[
              { name: 'title', label: 'Certificate Title', required: true },
              { name: 'issuer', label: 'Issuer / Provider', required: true, half: true, placeholder: 'Coursera, Wipro...' },
              { name: 'issueDate', label: 'Issue Date', half: true, placeholder: '2024' },
              { name: 'credentialUrl', label: 'Credential Verification Link', placeholder: 'https://...' },
              {
                name: 'fileUrl',
                label: 'Certificate Image or PDF',
                type: 'upload',
                purpose: 'certificate',
                fileTypeField: 'fileType',
              },
              { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
              { name: 'isPublished', label: 'Published (visible on live site)', type: 'checkbox', defaultValue: true },
            ]}
          />
        );

      case 'achievements':
        return (
          <CollectionManager
            title="Achievements"
            description="Showcase awards, published tools, hackathons, and notable milestones."
            slug="achievements"
            onToast={showToast}
            onChanged={refreshSummary}
            renderRowTitle={(item) => item.title}
            renderRowMeta={(item) => [item.issuer, item.date].filter(Boolean).join(' • ')}
            fields={[
              { name: 'title', label: 'Achievement Title', required: true },
              { name: 'issuer', label: 'Issuer / Platform', half: true },
              { name: 'date', label: 'Date / Year', half: true, placeholder: '2024' },
              { name: 'link', label: 'Optional Link', placeholder: 'https://...' },
              { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
              { name: 'isPublished', label: 'Published (visible on live site)', type: 'checkbox', defaultValue: true },
            ]}
          />
        );

      case 'testimonials':
        return (
          <CollectionManager
            title="Testimonials"
            description="Add quotes and endorsements from mentors, teammates, or clients."
            slug="testimonials"
            onToast={showToast}
            onChanged={refreshSummary}
            renderRowTitle={(item) => item.authorName}
            renderRowMeta={(item) =>
              [item.authorRole, item.organization].filter(Boolean).join(' • ')
            }
            fields={[
              { name: 'authorName', label: 'Person Name', required: true, half: true },
              { name: 'authorRole', label: 'Role / Title', half: true },
              { name: 'organization', label: 'Organization', half: true },
              { name: 'avatarUrl', label: 'Photo (Optional)', type: 'upload', purpose: 'image' },
              { name: 'quote', label: 'Quote', type: 'textarea', rows: 4, required: true },
              { name: 'isPublished', label: 'Published (visible on live site)', type: 'checkbox', defaultValue: true },
            ]}
          />
        );

      case 'socials':
        return (
          <CollectionManager
            title="Social Links"
            description="Manage social profiles displayed in your Hero, Contact, and Footer."
            slug="social-links"
            onToast={showToast}
            onChanged={refreshSummary}
            renderRowTitle={(item) => item.label}
            renderRowMeta={(item) => `${item.platform} • ${item.url}`}
            fields={[
              {
                name: 'platform',
                label: 'Platform',
                type: 'select',
                half: true,
                defaultValue: 'github',
                options: [
                  { value: 'github', label: 'GitHub' },
                  { value: 'linkedin', label: 'LinkedIn' },
                  { value: 'x', label: 'X / Twitter' },
                  { value: 'facebook', label: 'Facebook' },
                  { value: 'instagram', label: 'Instagram' },
                  { value: 'youtube', label: 'YouTube' },
                  { value: 'email', label: 'Email' },
                  { value: 'website', label: 'Website / Other' },
                ],
              },
              { name: 'label', label: 'Display Label', required: true, half: true, placeholder: 'GitHub' },
              { name: 'url', label: 'URL (or mailto:)', required: true, placeholder: 'https://github.com/...' },
              { name: 'isPublished', label: 'Visible publicly', type: 'checkbox', defaultValue: true },
            ]}
          />
        );

      case 'navigation':
        return <NavigationSectionsEditor onToast={showToast} onChanged={refreshSummary} />;

      case 'inbox':
        return <InboxPanel onToast={showToast} onChanged={refreshSummary} />;

      case 'security':
        return (
          <SecurityPanel
            admin={admin}
            sessions={sessions}
            onToast={showToast}
            onLogout={handleLogout}
            onRefresh={refreshSession}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#060910] text-slate-100">
      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800/80 bg-[#060910]/90 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="font-display text-lg font-bold text-white">
          Admin Studio<span className="text-cyan-400">.</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((v) => !v)}
          aria-label="Toggle admin sidebar"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200"
        >
          {mobileNavOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-800/80 bg-[#080c15] transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="border-b border-slate-800/80 px-5 py-5">
            <Link to="/" className="font-display text-xl font-bold text-white">
              Portfolio<span className="text-cyan-400">CMS</span>
            </Link>
            <p className="mt-0.5 truncate font-mono text-[10px] uppercase tracking-wider text-slate-500">
              {admin?.email}
            </p>
          </div>

          <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4" aria-label="Admin sections">
            {NAV_GROUPS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                    active
                      ? 'bg-cyan-400/15 text-cyan-300 border border-cyan-400/25'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-white border border-transparent'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 flex-shrink-0" />
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.id === 'inbox' && summary?.unreadMessages > 0 && (
                    <span className="rounded-full bg-cyan-400 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                      {summary.unreadMessages}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="space-y-2 border-t border-slate-800/80 p-3">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary w-full !justify-start !px-3.5 !py-2 !text-xs"
            >
              <FaExternalLinkAlt className="h-3 w-3 text-cyan-400" />
              Open Live Portfolio
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="btn-danger w-full !justify-start !px-3.5 !py-2 !text-xs"
            >
              <FaSignOutAlt className="h-3 w-3" />
              Sign Out
            </button>
          </div>
        </aside>

        {mobileNavOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/60 lg:hidden"
            onClick={() => setMobileNavOpen(false)}
          />
        )}

        <main className="min-w-0 flex-1 overflow-x-hidden px-4 py-6 sm:px-8 sm:py-8 lg:px-12">
          <div className="mx-auto min-w-0 max-w-5xl">{renderContent()}</div>
        </main>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
