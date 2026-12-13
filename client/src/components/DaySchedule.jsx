import { dayLabel } from '../lib/weather.js';
import { toMin, fmtDuration } from '../lib/time.js';

// Block colour by importance (1 = calm, 5 = intense)
const COLORS = {
  1: 'border-slate-400 bg-slate-200/90 text-slate-900 dark:border-slate-400 dark:bg-slate-600/50 dark:text-slate-100',
  2: 'border-sky-500 bg-sky-100/95 text-sky-950 dark:border-sky-400 dark:bg-sky-500/25 dark:text-sky-100',
  3: 'border-indigo-500 bg-indigo-100/95 text-indigo-950 dark:border-indigo-400 dark:bg-indigo-500/25 dark:text-indigo-100',
  4: 'border-violet-600 bg-violet-200/95 text-violet-950 dark:border-violet-400 dark:bg-violet-500/30 dark:text-violet-100',
  5: 'border-fuchsia-600 bg-fuchsia-200/95 text-fuchsia-950 dark:border-fuchsia-400 dark:bg-fuchsia-500/30 dark:text-fuchsia-100',
};

// Put overlapping tasks side by side instead of on top of each other
function layout(blocks) {
  const laneEnds = [];
  const placed = blocks.map((b) => {
    let lane = laneEnds.findIndex((end) => end <= b.s);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(b.e);
    } else {
      laneEnds[lane] = b.e;
    }
    return { ...b, lane };
  });
  return { placed, lanes: Math.max(1, laneEnds.length) };
}

export default function DaySchedule({ date, tasks, today }) {
  const day = tasks
    .filter((t) => t.date === date)
    .map((t) => ({ ...t, s: toMin(t.startTime), e: toMin(t.endTime) }))
    .sort((a, b) => a.s - b.s || a.e - b.e);

  const open = day.filter((t) => !t.completed);
  const totalMin = open.reduce((sum, t) => sum + (t.e - t.s), 0);

  // Show 07:00-23:00 by default, and stretch if something sits outside that
  const lo = Math.min(7, day.length ? Math.floor(Math.min(...day.map((t) => t.s)) / 60) : 7);
  const hi = Math.max(23, day.length ? Math.ceil(Math.max(...day.map((t) => t.e)) / 60) : 23);
  const span = (hi - lo) * 60;
  const pct = (minutes) => `${((minutes - lo * 60) / span) * 100}%`;
  const hours = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

  const { placed, lanes } = layout(day);
  const nightFrom = Math.max(22 * 60, lo * 60);

  return (
    <section className="card flex min-h-0 flex-1 flex-col gap-2 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <h2 className="text-base font-bold">{dayLabel(date, today)} at a glance</h2>
          <p className="text-xs muted">
            {open.length} {open.length === 1 ? 'task' : 'tasks'} · {fmtDuration(totalMin)} scheduled
          </p>
        </div>
        {lanes > 1 && (
          <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">Some tasks overlap</p>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto py-2 pr-1">
        <div className="relative h-full min-h-[22rem]">
          {hours.map((h) => (
            <div
              key={h}
              className="absolute inset-x-0 flex -translate-y-1/2 items-center gap-2"
              style={{ top: pct(h * 60) }}
              aria-hidden="true"
            >
              <span className="w-10 text-right text-[10px] muted">{String(h).padStart(2, '0')}:00</span>
              <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
            </div>
          ))}

          <div className="absolute inset-y-0 left-12 right-0">
            {nightFrom < hi * 60 && (
              <div
                className="absolute inset-x-0 rounded-md bg-violet-500/10"
                style={{ top: pct(nightFrom), bottom: 0 }}
                aria-hidden="true"
              >
                <span className="absolute right-2 top-1 text-[10px] muted">🌙 late hours</span>
              </div>
            )}

            {placed.map((t) => (
              <div
                key={t._id}
                className="absolute p-0.5"
                style={{
                  top: pct(t.s),
                  height: `${((t.e - t.s) / span) * 100}%`,
                  left: `${(t.lane / lanes) * 100}%`,
                  width: `${100 / lanes}%`,
                }}
              >
                <div
                  className={`h-full overflow-hidden rounded-lg border-l-4 px-2 py-1 shadow-sm ${COLORS[t.importance] ?? COLORS[3]} ${
                    t.completed ? 'opacity-50' : ''
                  }`}
                  title={`${t.title}, ${t.startTime}–${t.endTime}`}
                >
                  <p className="truncate text-xs font-semibold leading-tight">{t.title}</p>
                  {t.e - t.s >= 90 && (
                    <p className="truncate text-[10px] opacity-80">
                      {t.startTime}–{t.endTime}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {day.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-center">
              <span className="text-3xl" aria-hidden="true">
                🌤️
              </span>
              <p className="text-sm muted">Nothing scheduled. A free day.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
