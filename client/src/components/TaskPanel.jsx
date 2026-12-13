import { useState } from 'react';
import { api, localDay } from '../lib/api.js';
import { dayLabel } from '../lib/weather.js';
import { toMin, fmtDuration } from '../lib/time.js';
import AddTaskDialog from './AddTaskDialog.jsx';

// Same colours as the day-view timeline, so a dot matches its block
const DOT = {
  1: 'bg-slate-400',
  2: 'bg-sky-500',
  3: 'bg-indigo-500',
  4: 'bg-violet-600',
  5: 'bg-fuchsia-600',
};

const inDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return localDay(d);
};

// A realistic crunch week, so anyone (including judges) can see the app work in one click
const demoTasks = () => {
  const t = (n, title, startTime, endTime, importance) => ({ title, date: inDays(n), startTime, endTime, importance });
  return [
    t(0, 'Study group', '14:00', '16:00', 2),
    t(1, 'Chemistry revision', '09:00', '12:00', 3),
    t(1, 'Part-time shift', '16:00', '20:00', 3),
    t(2, 'Physics revision', '10:00', '14:00', 4),
    t(2, 'Essay writing', '18:00', '23:00', 4),
    t(3, 'Physics exam', '09:00', '12:00', 5),
    t(3, 'Lab report', '13:00', '18:00', 4),
    t(3, 'Group project call', '19:00', '22:30', 3),
    t(4, 'Presentation prep', '09:00', '13:00', 4),
    t(4, 'History essay', '14:00', '21:00', 4),
    t(5, 'Reading for seminar', '10:00', '12:00', 2),
  ];
};

const minutesOf = (t) => toMin(t.endTime) - toMin(t.startTime);

// Tasks arrive sorted by date then start time, so consecutive tasks share a day
function groupByDay(tasks) {
  const groups = [];
  for (const t of tasks) {
    const last = groups[groups.length - 1];
    if (last && last.date === t.date) last.items.push(t);
    else groups.push({ date: t.date, items: [t] });
  }
  return groups;
}

export default function TaskPanel({ tasks, today, defaultDate, onChanged }) {
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function run(action) {
    setBusy(true);
    setError('');
    try {
      await action();
      await onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const createTask = async (task) => {
    await api.createTask(task);
    await onChanged();
  };
  const loadDemo = () => run(() => Promise.all(demoTasks().map((t) => api.createTask(t))));

  const open = tasks.filter((t) => !t.completed);
  const done = tasks.filter((t) => t.completed);

  return (
    <section className="card flex min-h-0 flex-1 flex-col gap-2 p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold">Your schedule</h2>
          <p className="text-xs muted">
            {open.length} open {open.length === 1 ? 'task' : 'tasks'}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          {tasks.length === 0 && (
            <button
              type="button"
              onClick={loadDemo}
              disabled={busy}
              className="rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-50 dark:border-indigo-400/40 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
            >
              Try a demo week
            </button>
          )}
          <button type="button" onClick={() => setAdding(true)} className="btn-primary">
            + Add task
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
        {tasks.length === 0 && (
          <p className="py-8 text-center text-sm muted">Nothing scheduled yet. Add a task, or try the demo week.</p>
        )}

        {groupByDay(open).map((g) => {
          const total = g.items.reduce((sum, t) => sum + minutesOf(t), 0);
          return (
            <div key={g.date}>
              <h3 className="sticky top-0 z-10 flex items-baseline justify-between bg-white/90 py-1 text-xs font-bold uppercase tracking-wide backdrop-blur dark:bg-slate-900/90">
                <span>
                  {dayLabel(g.date, today)}
                  {g.date < today && (
                    <span className="ml-2 font-semibold normal-case text-amber-600 dark:text-amber-400">Past</span>
                  )}
                </span>
                <span className="font-medium normal-case muted">{fmtDuration(total)}</span>
              </h3>
              <ul className="divide-y divide-slate-200/70 dark:divide-white/10">
                {g.items.map((t) => (
                  <TaskRow key={t._id} task={t} busy={busy} run={run} />
                ))}
              </ul>
            </div>
          );
        })}

        {done.length > 0 && (
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer text-xs muted">Completed ({done.length})</summary>
            <ul className="mt-1 divide-y divide-slate-200/70 dark:divide-white/10">
              {done.map((t) => (
                <TaskRow key={t._id} task={t} today={today} busy={busy} run={run} />
              ))}
            </ul>
          </details>
        )}
      </div>

      {adding && (
        <AddTaskDialog
          today={today}
          defaultDate={defaultDate}
          onCreate={createTask}
          onClose={() => setAdding(false)}
        />
      )}
    </section>
  );
}

// `today` is only passed for completed tasks, which are listed flat and so need their date shown
function TaskRow({ task, today, busy, run }) {
  return (
    <li className="flex items-center gap-2.5 py-1.5">
      <input
        type="checkbox"
        checked={task.completed}
        disabled={busy}
        onChange={() => run(() => api.updateTask(task._id, { completed: !task.completed }))}
        aria-label={`Mark "${task.title}" as ${task.completed ? 'not done' : 'done'}`}
        className="h-4 w-4 shrink-0 accent-indigo-600"
      />
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${DOT[task.importance] ?? DOT[3]}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className={`truncate text-sm font-medium ${task.completed ? 'text-slate-400 line-through' : ''}`}>
          {task.title}
        </p>
        <p className="truncate text-xs muted">
          {today && `${dayLabel(task.date, today)} · `}
          {task.startTime}–{task.endTime} · {fmtDuration(minutesOf(task))}
          <span className="sr-only"> · importance {task.importance} of 5</span>
        </p>
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={() => run(() => api.deleteTask(task._id))}
        aria-label={`Delete "${task.title}"`}
        className="shrink-0 rounded px-2 py-1 text-sm text-slate-400 transition hover:bg-red-50 hover:text-red-700 disabled:opacity-50 dark:hover:bg-red-500/10 dark:hover:text-red-400"
      >
        ✕
      </button>
    </li>
  );
}
