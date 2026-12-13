// Pure, explainable stress forecast. No DB or network calls, so it is easy to test.
//
// Daily score (0-100) = workload (max 50) + fatigue carried over (max 25) + body state (max 25),
// multiplied by the user's personal sensitivity (default 1).
//
//  - Workload:  hours scheduled that day, weighted by importance. Work after 10pm or before 6am costs extra.
//  - Fatigue:   half of yesterday's fatigue plus half of yesterday's workload rolls into today,
//               so several heavy days in a row compound, while a light day lets you recover.
//  - Body state: recent sleep debt and low mood/energy from check-ins, fading over the week.

const DAY_MS = 24 * 60 * 60 * 1000;
const IDEAL_SLEEP = 7.5;
const NIGHT_START = 22 * 60; // work from 22:00 counts extra
const NIGHT_END = 6 * 60; // and so does work before 06:00
const FULL_DAY_HOURS = 8; // 8 weighted hours = a maxed-out workload

export const toDay = (d) => new Date(d).toISOString().slice(0, 10);
export const dayIndex = (dayStr) => Math.floor(Date.parse(`${dayStr}T00:00:00Z`) / DAY_MS);
export const dayFromIndex = (i) => new Date(i * DAY_MS).toISOString().slice(0, 10);

export const toMinutes = (hhmm) => {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + m;
};

const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);

export function labelFor(score) {
  if (score < 30) return 'sunny';
  if (score < 50) return 'cloudy';
  if (score < 70) return 'rainy';
  return 'stormy';
}

// Minutes of the block [start, end] that fall in the night window
const nightMinutes = (start, end) =>
  Math.max(0, Math.min(end, NIGHT_END) - start) + Math.max(0, end - Math.max(start, NIGHT_START));

/**
 * @param {Object}   input
 * @param {Array}    input.tasks        [{ title, date:'YYYY-MM-DD', startTime:'HH:MM', endTime:'HH:MM', importance, completed }]
 * @param {Array}    input.checkIns     [{ date:'YYYY-MM-DD', mood, energy, sleepHours }]
 * @param {string}   input.startDate    'YYYY-MM-DD' (usually today)
 * @param {number}   [input.days=7]
 * @param {number}   [input.sensitivity=1]
 */
export function computeForecast({ tasks, checkIns = [], startDate, days = 7, sensitivity = 1 }) {
  const start = dayIndex(startDate);

  // Body state from the last 3 check-ins: sleep debt + low mood/energy (0..1)
  const recent = [...checkIns].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const avgSleep = avg(recent.map((c) => c.sleepHours));
  const avgMood = avg(recent.map((c) => (c.mood + c.energy) / 2));
  const sleepDebt = avgSleep === null ? 0 : clamp((IDEAL_SLEEP - avgSleep) / 3);
  const lowMood = avgMood === null ? 0 : clamp((3 - avgMood) / 2);
  const bodyState = 0.6 * sleepDebt + 0.4 * lowMood;

  const weighted = Array(days).fill(0); // importance-weighted hours
  const scheduled = Array(days).fill(0); // plain hours
  const night = Array(days).fill(0); // hours in the night window
  const titles = Array.from({ length: days }, () => []);

  for (const t of tasks) {
    if (t.completed || !t.date || !t.startTime || !t.endTime) continue;
    const i = dayIndex(t.date) - start;
    if (i < 0 || i >= days) continue;

    const s = toMinutes(t.startTime);
    const e = toMinutes(t.endTime);
    if (!(e > s)) continue;

    const hours = (e - s) / 60;
    const nightHours = nightMinutes(s, e) / 60;
    const weight = (t.importance ?? 3) / 3; // 3 = normal importance

    weighted[i] += hours * weight + nightHours * 0.5;
    scheduled[i] += hours;
    night[i] += nightHours;
    titles[i].push(t.title);
  }

  const result = [];
  let fatigue = 0;
  let prevLoad = 0;

  for (let i = 0; i < days; i++) {
    if (i > 0) fatigue = 0.5 * (fatigue + prevLoad);

    const load = clamp(weighted[i] / FULL_DAY_HOURS);
    const workloadPts = load * 50;
    const fatiguePts = fatigue * 25;
    // Tired-and-low from check-ins fades day by day
    const bodyPts = bodyState * 25 * Math.pow(0.85, i);

    const score = Math.round(clamp((workloadPts + fatiguePts + bodyPts) * sensitivity, 0, 100));

    const reasons = [];
    if (titles[i].length) {
      const shown = titles[i].slice(0, 3).join(', ');
      reasons.push(`scheduled: ${shown}${titles[i].length > 3 ? ` +${titles[i].length - 3} more` : ''}`);
    }
    if (night[i] > 0) reasons.push('work late at night counts extra');
    if (fatiguePts >= 6) reasons.push('tiredness carried over from busy days before');
    if (bodyPts >= 8) reasons.push('recent sleep/mood is low');

    result.push({
      date: dayFromIndex(start + i),
      score,
      label: labelFor(score),
      workloadHours: Number(scheduled[i].toFixed(1)),
      reasons,
    });

    prevLoad = load;
  }
  return result;
}
