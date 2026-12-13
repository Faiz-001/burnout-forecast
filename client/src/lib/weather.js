// Maps a forecast label to its icon, colours (light + dark) and a short plain-English blurb.
export const WEATHER = {
  sunny: {
    icon: '☀️',
    name: 'Sunny',
    card: 'bg-linear-to-br from-amber-100 to-orange-100 border-amber-300/70 dark:from-amber-500/20 dark:to-orange-500/10 dark:border-amber-400/30',
    ring: 'ring-amber-500',
    bar: 'bg-amber-400',
    text: 'text-amber-900 dark:text-amber-200',
    blurb: 'A light day. Good time to get ahead or rest up.',
  },
  cloudy: {
    icon: '⛅',
    name: 'Cloudy',
    card: 'bg-linear-to-br from-sky-100 to-cyan-100 border-sky-300/70 dark:from-sky-500/20 dark:to-cyan-500/10 dark:border-sky-400/30',
    ring: 'ring-sky-500',
    bar: 'bg-sky-400',
    text: 'text-sky-900 dark:text-sky-200',
    blurb: 'Manageable, but keep an eye on it.',
  },
  rainy: {
    icon: '🌧️',
    name: 'Rainy',
    card: 'bg-linear-to-br from-blue-200 to-indigo-200 border-blue-400/70 dark:from-blue-500/25 dark:to-indigo-500/20 dark:border-blue-400/40',
    ring: 'ring-blue-600',
    bar: 'bg-blue-500',
    text: 'text-blue-950 dark:text-blue-200',
    blurb: 'A heavy day. Protect your sleep and breaks.',
  },
  stormy: {
    icon: '⛈️',
    name: 'Stormy',
    card: 'bg-linear-to-br from-violet-300 to-fuchsia-200 border-violet-500/70 dark:from-violet-500/35 dark:to-fuchsia-500/20 dark:border-violet-400/50',
    ring: 'ring-violet-600',
    bar: 'bg-violet-600',
    text: 'text-violet-950 dark:text-violet-200',
    blurb: 'Burnout risk is high. Protect your sleep.',
  },
};

export function dayLabel(dateStr, todayStr) {
  if (dateStr === todayStr) return 'Today';
  // Noon avoids any daylight-saving edge cases when only the weekday/day are shown
  const d = new Date(`${dateStr}T12:00:00`);
  return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' });
}
