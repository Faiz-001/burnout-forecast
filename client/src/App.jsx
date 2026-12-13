import { useCallback, useEffect, useState } from 'react';
import { api } from './lib/api.js';
import ForecastStrip from './components/ForecastStrip.jsx';
import DayDetail from './components/DayDetail.jsx';
import TaskPanel from './components/TaskPanel.jsx';
import DaySchedule from './components/DaySchedule.jsx';
import CheckInForm from './components/CheckInForm.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';
import PrivacyDialog from './components/PrivacyDialog.jsx';
import Skeleton from './components/Skeleton.jsx';

const TABS = [
  { id: 'today', icon: '🌤️', label: 'Today' },
  { id: 'tasks', icon: '📚', label: 'Tasks' },
  { id: 'day', icon: '🗓️', label: 'Day view' },
];

export default function App() {
  const [data, setData] = useState(null); // { today, forecast }
  const [tasks, setTasks] = useState([]);
  const [selected, setSelected] = useState(0);
  const [tab, setTab] = useState('today'); // phones show one panel at a time; desktop shows all
  const [error, setError] = useState('');
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [resetCount, setResetCount] = useState(0); // bumps after "Delete my data" so forms start fresh

  const refresh = useCallback(async () => {
    try {
      const [forecast, taskList] = await Promise.all([api.getForecast(), api.getTasks()]);
      setData(forecast);
      setTasks(taskList);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  function handleDeleted() {
    setPrivacyOpen(false);
    setSelected(0);
    setData(null);
    setTasks([]);
    setResetCount((n) => n + 1);
    refresh(); // a new anonymous ID is created on this request
  }

  // Panels are always mounted; on small screens only the active tab is visible
  const panel = (id) => `${tab === id ? 'flex' : 'hidden'} min-h-0 flex-col gap-3 lg:col-span-4 lg:flex`;

  return (
    <div className="mx-auto flex h-dvh w-full max-w-[1800px] flex-col gap-3 p-3 sm:p-4 lg:px-8">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-fuchsia-500 text-xl shadow-md shadow-indigo-500/30"
            aria-hidden="true"
          >
            ⛈️
          </div>
          <div>
            <h1 className="text-lg font-extrabold leading-tight sm:text-xl">Burnout Forecast</h1>
            <p className="hidden text-xs muted sm:block">See stress coming a week ahead, before it hits.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            aria-label="Privacy and your data"
            title="Privacy and your data"
            className="card flex h-10 w-10 items-center justify-center text-lg transition hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <span aria-hidden="true">🔒</span>
          </button>
          <ThemeToggle />
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="card flex items-center justify-between gap-3 border-red-300 p-3 text-sm dark:border-red-400/40"
        >
          <span className="text-red-700 dark:text-red-300">{error}</span>
          <button type="button" onClick={refresh} className="btn-primary shrink-0">
            Try again
          </button>
        </div>
      )}
      {!data && !error && <Skeleton />}

      {data && (
        <>
          <ForecastStrip
            forecast={data.forecast}
            today={data.today}
            selected={selected}
            onSelect={setSelected}
          />

          <main className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] gap-3 lg:grid-cols-12">
            <div className={`${panel('today')} overflow-y-auto`}>
              <DayDetail key={data.forecast[selected].date} day={data.forecast[selected]} today={data.today} />
              <CheckInForm key={resetCount} onSaved={refresh} />
            </div>

            <div className={panel('tasks')}>
              <TaskPanel
                tasks={tasks}
                today={data.today}
                defaultDate={data.forecast[selected].date}
                onChanged={refresh}
              />
            </div>

            <div className={panel('day')}>
              <DaySchedule date={data.forecast[selected].date} tasks={tasks} today={data.today} />
            </div>
          </main>

          <nav className="card grid grid-cols-3 gap-1 p-1 lg:hidden" aria-label="Sections">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                aria-current={tab === t.id ? 'page' : undefined}
                className={`flex flex-col items-center rounded-xl py-1.5 text-xs font-semibold transition ${
                  tab === t.id
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-white/10'
                }`}
              >
                <span className="text-lg leading-none" aria-hidden="true">
                  {t.icon}
                </span>
                {t.label}
              </button>
            ))}
          </nav>

          <footer className="hidden text-center text-[11px] muted lg:block">
            A planning aid, not medical advice. If you are struggling, please talk to someone you trust.{' · '}
            <button type="button" onClick={() => setPrivacyOpen(true)} className="underline">
              Privacy and your data
            </button>
          </footer>
        </>
      )}

      {privacyOpen && <PrivacyDialog onClose={() => setPrivacyOpen(false)} onDeleted={handleDeleted} />}
    </div>
  );
}
