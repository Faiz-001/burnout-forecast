import { useEffect, useState } from 'react';
import { toMin } from '../lib/time.js';

const IMPORTANCE = [
  { v: 1, text: 'Low' },
  { v: 2, text: 'Minor' },
  { v: 3, text: 'Normal' },
  { v: 4, text: 'High' },
  { v: 5, text: 'Critical' },
];

function Field({ label, children, className = '' }) {
  return (
    <label className={className}>
      <span className="mb-0.5 block text-[10px] font-semibold uppercase tracking-wide muted">{label}</span>
      {children}
    </label>
  );
}

// Bottom sheet on phones, centred dialog on larger screens.
// Stays open after adding so several tasks can be entered in a row.
export default function AddTaskDialog({ today, defaultDate, onCreate, onClose }) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate || today);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [importance, setImportance] = useState(3);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [added, setAdded] = useState('');

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function handleSubmit(e) {
    e.preventDefault();
    setAdded('');
    if (toMin(endTime) <= toMin(startTime)) {
      setError('End time must be after the start time.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onCreate({ title: title.trim(), date, startTime, endTime, importance });
      setAdded(`Added "${title.trim()}". Add another, or close.`);
      setTitle(''); // keep date and times for the next one
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-task-heading"
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-3 rounded-t-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:rounded-2xl dark:border-white/10 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between">
          <h2 id="add-task-heading" className="text-base font-bold">
            Add a task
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

        <input
          autoFocus
          required
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What are you doing? e.g. Chemistry revision"
          aria-label="Task name"
          className="input"
        />

        <div className="grid grid-cols-2 gap-2">
          <Field label="Date" className="col-span-2">
            <input required type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} className="input" />
          </Field>
          <Field label="Starts">
            <input required type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="input" />
          </Field>
          <Field label="Ends">
            <input required type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="input" />
          </Field>
          <Field label="Importance" className="col-span-2">
            <select value={importance} onChange={(e) => setImportance(Number(e.target.value))} className="input">
              {IMPORTANCE.map((o) => (
                <option key={o.v} value={o.v}>
                  {o.text}
                </option>
              ))}
            </select>
          </Field>
        </div>

        {error && (
          <p role="alert" className="text-xs text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        {added && <p className="text-xs text-emerald-700 dark:text-emerald-400">{added}</p>}

        <div className="flex gap-2">
          <button type="submit" disabled={busy} className="btn-primary flex-1">
            {busy ? 'Adding…' : 'Add task'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-white/10"
          >
            Close
          </button>
        </div>
      </form>
    </div>
  );
}
