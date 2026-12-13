import { useEffect, useState } from 'react';
import { api, resetGuestId } from '../lib/api.js';

// Bottom sheet on phones, centred dialog on larger screens
export default function PrivacyDialog({ onClose, onDeleted }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function download() {
    setBusy(true);
    setError('');
    try {
      const data = await api.exportMyData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'burnout-forecast-data.json';
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function deleteAll() {
    setBusy(true);
    setError('');
    try {
      await api.deleteMyData();
      resetGuestId();
      onDeleted();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-heading"
        className="max-h-[90dvh] w-full max-w-md space-y-3 overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:rounded-2xl dark:border-white/10 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between">
          <h2 id="privacy-heading" className="text-base font-bold">
            Privacy and your data
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
          >
            ✕
          </button>
        </div>

        <ul className="list-inside list-disc space-y-1 text-sm text-slate-700 dark:text-slate-300">
          <li>No account, email or password. Your data is tied to an anonymous ID stored in this browser.</li>
          <li>We store only your tasks and check-ins, to work out your forecast.</li>
          <li>No ads or analytics, and your data is never sold or shared.</li>
          <li>Clearing this browser's data means losing access to your tasks, so download a copy if you want one.</li>
        </ul>

        <p className="rounded-lg bg-slate-100 p-2.5 text-xs text-slate-700 dark:bg-white/5 dark:text-slate-300">
          Burnout Forecast is a planning aid, not medical advice. If you are struggling, please talk to someone you
          trust or a health professional.
        </p>

        {error && (
          <p role="alert" className="text-xs text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        {confirming ? (
          <div className="space-y-2 rounded-lg border border-red-300 bg-red-50 p-3 dark:border-red-400/40 dark:bg-red-500/10">
            <p className="text-sm font-semibold text-red-800 dark:text-red-300">
              Delete all your tasks and check-ins? This cannot be undone.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={deleteAll}
                disabled={busy}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {busy ? 'Deleting…' : 'Yes, delete everything'}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={busy}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-white dark:border-slate-600 dark:hover:bg-white/10"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={download} disabled={busy} className="btn-primary flex-1">
              {busy ? 'Preparing…' : 'Download my data'}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="flex-1 rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 dark:border-red-400/40 dark:text-red-300 dark:hover:bg-red-500/10"
            >
              Delete my data
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
