import { useEffect, useState } from 'react';
import { FaCheck, FaDownload, FaEnvelope, FaEnvelopeOpen, FaTrash } from 'react-icons/fa';
import { adminApi } from '../../lib/api';
import ConfirmModal from './ConfirmModal';

export default function InboxPanel({ onToast, onChanged }) {
  const [tab, setTab] = useState('messages');
  const [messages, setMessages] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [mRes, sRes] = await Promise.all([adminApi.getMessages(), adminApi.getSubscribers()]);
      setMessages(mRes.messages || []);
      setSubscribers(sRes.subscribers || []);
    } catch (err) {
      onToast?.({ type: 'error', message: err.message || 'Could not load inbox.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleRead = async (msg) => {
    try {
      await adminApi.markMessageRead(msg.id, !msg.isRead);
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, isRead: !m.isRead } : m))
      );
      onChanged?.();
    } catch (err) {
      onToast?.({ type: 'error', message: err.message || 'Failed to update status.' });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.kind === 'message') {
        await adminApi.deleteMessage(deleteTarget.item.id);
        setMessages((prev) => prev.filter((m) => m.id !== deleteTarget.item.id));
      } else {
        await adminApi.deleteSubscriber(deleteTarget.item.id);
        setSubscribers((prev) => prev.filter((s) => s.id !== deleteTarget.item.id));
      }
      setDeleteTarget(null);
      onToast?.({ type: 'success', message: 'Deleted permanently.' });
      onChanged?.();
    } catch (err) {
      onToast?.({ type: 'error', message: err.message || 'Delete failed.' });
    } finally {
      setDeleting(false);
    }
  };

  const exportSubscribersCsv = () => {
    const rows = ['email,subscribed_at', ...subscribers.map((s) => `${s.email},${s.createdAt}`)];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio-subscribers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Messages &amp; Subscribers</h2>
          <p className="mt-1 text-sm text-slate-400">
            All contact form submissions and newsletter signups stored persistently in your database.
          </p>
        </div>

        <div className="inline-flex self-start rounded-xl border border-slate-800 bg-slate-950/70 p-1 sm:self-auto">
          <button
            type="button"
            onClick={() => setTab('messages')}
            className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium ${
              tab === 'messages' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            Messages ({messages.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('subscribers')}
            className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium ${
              tab === 'subscribers' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            Subscribers ({subscribers.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-800/60" />
          ))}
        </div>
      ) : tab === 'messages' ? (
        messages.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-400">
            No contact messages yet. Submissions from your contact form will appear here automatically.
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`glass-panel rounded-2xl p-5 ${
                  !msg.isRead ? 'border-cyan-400/40' : ''
                }`}
              >
                <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      {!msg.isRead && (
                        <span className="h-2 w-2 flex-shrink-0 rounded-full bg-cyan-400" title="Unread" />
                      )}
                      <h3 className="break-words font-display text-base font-bold text-white">{msg.name}</h3>
                      <a
                        href={`mailto:${msg.email}`}
                        className="break-all font-mono text-xs text-cyan-300 hover:underline"
                      >
                        {msg.email}
                      </a>
                    </div>
                    {msg.subject && (
                      <p className="mt-1 break-words text-sm font-medium text-emerald-300">{msg.subject}</p>
                    )}
                    <p className="mt-2 whitespace-pre-line break-words text-sm text-slate-300">{msg.message}</p>
                    <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                      {new Date(msg.createdAt).toLocaleString()}
                      {msg.emailed ? ' • Email notification sent' : ' • Saved in database'}
                    </p>
                  </div>

                  <div className="flex flex-shrink-0 flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => toggleRead(msg)}
                      className="btn-secondary !px-3 !py-1.5 !text-xs"
                    >
                      {msg.isRead ? (
                        <>
                          <FaEnvelope className="h-3 w-3" /> Unread
                        </>
                      ) : (
                        <>
                          <FaEnvelopeOpen className="h-3 w-3" /> Mark Read
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ kind: 'message', item: msg })}
                      className="btn-danger !px-3 !py-1.5 !text-xs"
                    >
                      <FaTrash className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-4">
          {subscribers.length > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={exportSubscribersCsv}
                className="btn-secondary !px-3.5 !py-2 !text-xs"
              >
                <FaDownload className="h-3 w-3" />
                Export CSV
              </button>
            </div>
          )}

          {subscribers.length === 0 ? (
            <div className="glass-panel rounded-2xl p-10 text-center text-sm text-slate-400">
              No newsletter subscribers yet.
            </div>
          ) : (
            <div className="glass-panel divide-y divide-slate-800 overflow-hidden rounded-2xl">
              {subscribers.map((sub) => (
                <div key={sub.id} className="flex min-w-0 items-center justify-between gap-4 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center gap-2 text-sm font-medium text-white">
                      <FaCheck className="h-3 w-3 flex-shrink-0 text-emerald-400" />
                      <span title={sub.email} className="truncate">{sub.email}</span>
                    </div>
                    <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                      {new Date(sub.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ kind: 'subscriber', item: sub })}
                    className="btn-danger flex-shrink-0 !px-3 !py-1.5 !text-xs"
                  >
                    <FaTrash className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete permanently?"
        description="This record will be permanently removed from the database."
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
