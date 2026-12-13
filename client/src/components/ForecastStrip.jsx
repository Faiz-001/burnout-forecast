import { WEATHER, dayLabel } from '../lib/weather.js';

export default function ForecastStrip({ forecast, today, selected, onSelect }) {
  return (
    <ul className="grid grid-cols-7 gap-1.5 sm:gap-3" aria-label="7-day stress forecast">
      {forecast.map((day, i) => {
        const w = WEATHER[day.label];
        const isSelected = i === selected;
        return (
          <li key={day.date}>
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-pressed={isSelected}
              aria-label={`${dayLabel(day.date, today)}: ${w.name}, stress ${day.score} out of 100`}
              className={`flex w-full flex-col items-center rounded-xl border px-1 py-2 text-center shadow-sm transition hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 sm:py-3 ${w.card} ${
                isSelected ? `ring-2 ring-offset-2 ring-offset-slate-100 dark:ring-offset-slate-950 ${w.ring}` : ''
              }`}
            >
              <span className="text-[10px] font-semibold text-slate-600 sm:text-xs dark:text-slate-300">
                {dayLabel(day.date, today)}
              </span>
              <span className="my-0.5 text-xl sm:text-3xl" aria-hidden="true">
                {w.icon}
              </span>
              <span className={`text-sm font-extrabold sm:text-xl ${w.text}`}>{day.score}</span>
              <span
                className="mt-1 hidden h-1.5 w-4/5 overflow-hidden rounded-full bg-white/60 sm:block dark:bg-black/30"
                aria-hidden="true"
              >
                <span className={`block h-full rounded-full ${w.bar}`} style={{ width: `${day.score}%` }} />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
