import { useEffect, useState } from 'react';
import { api, localDay } from '../lib/api.js';

const MOOD = [
  { v: 1, icon: '😞', text: 'Awful' },
  { v: 2, icon: '🙁', text: 'Low' },
  { v: 3, icon: '😐', text: 'Okay' },
  { v: 4, icon: '🙂', text: 'Good' },
  { v: 5, icon: '😄', text: 'Great' },
];

const ENERGY = [
  { v: 1, icon: '🪫', text: 'Drained' },
  { v: 2, icon: '😴', text: 'Low' },
  { v: 3, icon: '🙂', text: 'Okay' },
  { v: 4, icon: '🔋', text: 'Good' },
  { v: 5, icon: '⚡', text: 'High' },
];

function Scale({ legend, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="text-xs font-semibold uppercase tracking-wide muted">{legend}</legend>
      <div className="mt-1 grid grid-cols-5 gap-1.5">
        {options.map((o) => (
          <button
            key={o.v}
            type="button"
            onClick={() => onChange(o.v)}
            aria-pressed={value === o.v}
            aria-label={`${legend}: ${o.text}`}
            className={`flex flex-col items-center rounded-lg border py-1.5 text-[10px] font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
              value === o.v
                ? 'border-indigo-500 bg-indigo-600 text-white shadow'
                : 'border-slate-200 bg-white/70 text-slate-600 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:border-slate-500'
            }`}
          >
            <span className="text-lg leading-none" aria-hidden="true">
              {o.icon}
            </span>
            {o.text}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function CheckInForm({ onSaved }) {
  const [mood, setMood] = useState(3);
  const [energy, setEnergy] = useState(3);
  const [sleepHours, setSleepHours] = useState(7);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  // If today's check-in already exists, start from it so saving again is an edit
  useEffect(() => {
    api
      .getCheckIns()
      .then((list) => {
        const todays = list.find((c) => c.date === localDay());
        if (todays) {
          setMood(todays.mood);
          setEnergy(todays.energy);
          setSleepHours(todays.sleepHours);
          setStatus('Already checked in today. You can update it.');
        }
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setStatus('');
    try {
      await api.saveCheckIn({ mood, energy, sleepHours });
      setStatus('Saved. Forecast updated.');
      onSaved?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-3 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-base font-bold">Daily check-in</h2>
        <p className="text-xs muted">10 seconds, better forecast</p>
      </div>

      <Scale legend="Mood" options={MOOD} value={mood} onChange={setMood} />
      <Scale legend="Energy" options={ENERGY} value={energy} onChange={setEnergy} />

      <div>
        <label htmlFor="sleep" className="flex justify-between text-xs font-semibold uppercase tracking-wide muted">
          <span>Sleep last night</span>
          <span className="text-sm font-bold normal-case tracking-normal text-slate-900 dark:text-slate-100">
            {sleepHours}h
          </span>
        </label>
        <div className="mt-1 flex items-center gap-3">
          <input
            id="sleep"
            type="range"
            min="0"
            max="12"
            step="0.5"
            value={sleepHours}
            onChange={(e) => setSleepHours(Number(e.target.value))}
            className="min-w-0 flex-1 accent-indigo-600"
          />
          <button type="submit" disabled={saving} className="btn-primary shrink-0">
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>

      {status && <p className="text-xs text-emerald-700 dark:text-emerald-400">{status}</p>}
      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </form>
  );
}
