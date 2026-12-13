import { useState } from 'react';
import { WEATHER, dayLabel } from '../lib/weather.js';

const ICONS = { move: '↔️', late: '🌙', break: '☕', sleep: '😴', protect: '🛡️' };

// Render with key={day.date} so the tab resets to a sensible default when you pick another day
export default function DayDetail({ day, today }) {
  const tips = day?.tips ?? [];
  const [tab, setTab] = useState(tips.length ? 'tips' : 'why');

  if (!day) return null;
  const w = WEATHER[day.label];

  const tabClass = (id) =>
    `rounded-md px-2.5 py-1 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
      tab === id
        ? 'bg-white/80 text-slate-900 shadow-sm dark:bg-white/15 dark:text-white'
        : 'text-slate-600 hover:bg-white/40 dark:text-slate-300 dark:hover:bg-white/10'
    }`;

  return (
    <section className={`rounded-2xl border p-4 shadow-sm ${w.card}`} aria-live="polite">
      <div className="flex items-center gap-3">
        <span className="text-4xl" aria-hidden="true">
          {w.icon}
        </span>
        <div className="min-w-0">
          <h2 className={`text-lg font-bold leading-tight ${w.text}`}>
            {dayLabel(day.date, today)}: {w.name}
          </h2>
          <p className="text-xs text-slate-700 dark:text-slate-300">
            Stress {day.score}/100 · about {day.workloadHours}h of work
          </p>
        </div>
      </div>

      <div className="mt-3 flex gap-1" role="tablist" aria-label="Day details">
        <button type="button" role="tab" aria-selected={tab === 'tips'} onClick={() => setTab('tips')} className={tabClass('tips')}>
          What you can do{tips.length > 0 && ` (${tips.length})`}
        </button>
        <button type="button" role="tab" aria-selected={tab === 'why'} onClick={() => setTab('why')} className={tabClass('why')}>
          Why this forecast
        </button>
      </div>

      <div role="tabpanel" className="mt-2 max-h-28 overflow-y-auto pr-1">
        {tab === 'tips' &&
          (tips.length ? (
            <ul className="space-y-1.5">
              {tips.map((tip) => (
                <li key={tip.text} className="flex items-start gap-2">
                  <span className="text-sm leading-5" aria-hidden="true">
                    {ICONS[tip.kind]}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-900 dark:text-slate-100">{tip.text}</p>
                    {tip.detail && <p className="text-[11px] text-slate-600 dark:text-slate-400">{tip.detail}</p>}
                  </div>
                  {tip.gain > 0 && (
                    <span className="shrink-0 rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
                      −{tip.gain}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-800 dark:text-slate-200">{w.blurb}</p>
          ))}

        {tab === 'why' &&
          (day.reasons.length ? (
            <ul className="list-inside list-disc space-y-0.5 text-xs text-slate-800 dark:text-slate-200">
              {day.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-800 dark:text-slate-200">Nothing is adding stress on this day.</p>
          ))}
      </div>
    </section>
  );
}
