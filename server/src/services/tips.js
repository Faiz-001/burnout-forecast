// Rule-based tips for busy days. Every "move" and "start earlier" tip is checked by re-running
// the real forecast with that change, so the numbers shown are what the app would actually show.

import { computeForecast, toMinutes, dayIndex } from './stress.js';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const NIGHT_START = 22 * 60;
const EARLIEST_START = 7 * 60;

const hhmm = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
const mean = (forecast) => forecast.reduce((sum, d) => sum + d.score, 0) / forecast.length;

function fmtDuration(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

function dayName(date, startDate) {
  const offset = dayIndex(date) - dayIndex(startDate);
  if (offset === 0) return 'Today';
  if (offset === 1) return 'Tomorrow';
  const d = new Date(`${date}T12:00:00Z`);
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()}`;
}

const overlaps = (tasks, date, s, e, ignore) =>
  tasks.some(
    (t) => t !== ignore && t.date === date && toMinutes(t.startTime) < e && s < toMinutes(t.endTime)
  );

export function addTips({ tasks, checkIns = [], forecast, startDate, sensitivity = 1 }) {
  const open = tasks.filter((t) => !t.completed && t.date && t.startTime && t.endTime);
  const days = forecast.length;
  const baseMean = mean(forecast);
  const sim = (list) => computeForecast({ tasks: list, checkIns, startDate, days, sensitivity });
  const name = (date) => dayName(date, startDate);

  const recent = [...checkIns].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const avgSleep = recent.length ? recent.reduce((s, c) => s + c.sleepHours, 0) / recent.length : null;

  // Move one task to a lighter day, but only if the whole week does not get worse
  function moveTip(day, i, dayTasks) {
    let best = null;
    for (const t of dayTasks) {
      if ((t.importance ?? 3) >= 5) continue; // never suggest moving a critical task
      const s = toMinutes(t.startTime);
      const e = toMinutes(t.endTime);

      forecast.forEach((target, ti) => {
        if (target.date === day.date || target.score >= day.score) return;
        if (overlaps(open, target.date, s, e, t)) return;

        const f = sim(open.map((x) => (x === t ? { ...x, date: target.date } : x)));
        const gain = day.score - f[i].score;
        const newTarget = f[ti].score;
        if (gain < 5 || newTarget >= 60 || newTarget > f[i].score || mean(f) > baseMean) return;

        if (!best || gain > best.gain || (gain === best.gain && newTarget < best.newTarget)) {
          best = { t, target, ti, gain, newDay: f[i].score, newTarget, minutes: e - s };
        }
      });
    }
    if (!best) return null;
    return {
      kind: 'move',
      text: `Move "${best.t.title}" (${fmtDuration(best.minutes)}) to ${name(best.target.date)}.`,
      detail: `${name(day.date)} ${day.score} → ${best.newDay}, ${name(best.target.date)} ${best.target.score} → ${best.newTarget}`,
      gain: best.gain,
    };
  }

  // Work that runs past 22:00 counts extra, so suggest starting earlier if there is room
  function lateTip(day, i, dayTasks) {
    let best = null;
    for (const t of dayTasks) {
      const s = toMinutes(t.startTime);
      const e = toMinutes(t.endTime);
      const over = e - NIGHT_START;
      if (over <= 0 || over >= e - s) continue;

      const newS = s - over;
      if (newS < EARLIEST_START || overlaps(open, t.date, newS, NIGHT_START, t)) continue;

      const f = sim(open.map((x) => (x === t ? { ...x, startTime: hhmm(newS), endTime: hhmm(NIGHT_START) } : x)));
      const gain = day.score - f[i].score;
      if (gain >= 2 && (!best || gain > best.gain)) best = { t, newS, gain, newDay: f[i].score };
    }
    if (!best) return null;
    return {
      kind: 'late',
      text: `Start "${best.t.title}" at ${hhmm(best.newS)} so it ends by 22:00.`,
      detail: `${name(day.date)} ${day.score} → ${best.newDay}`,
      gain: best.gain,
    };
  }

  function breakTip(day, dayTasks) {
    if (day.workloadHours < 4) return null;
    const blocks = dayTasks
      .map((t) => ({ title: t.title, s: toMinutes(t.startTime), e: toMinutes(t.endTime) }))
      .sort((a, b) => a.s - b.s);

    if (blocks.length === 1) {
      const b = blocks[0];
      return b.e - b.s >= 240
        ? { kind: 'break', text: `"${b.title}" runs ${fmtDuration(b.e - b.s)} without a break. Split it into two blocks.` }
        : null;
    }

    let maxGap = -Infinity;
    for (let k = 1; k < blocks.length; k++) maxGap = Math.max(maxGap, blocks[k].s - blocks[k - 1].e);
    return day.workloadHours >= 5 && maxGap < 30
      ? { kind: 'break', text: 'No gap of 30 minutes between tasks. Leave a real break somewhere in the day.' }
      : null;
  }

  return forecast.map((day, i) => {
    const dayTasks = open.filter((t) => t.date === day.date);
    const tips = [];

    if (day.score >= 50) tips.push(moveTip(day, i, dayTasks));
    if (day.score >= 30) tips.push(lateTip(day, i, dayTasks));
    if (day.score >= 50) tips.push(breakTip(day, dayTasks));
    if (avgSleep !== null && avgSleep < 6.5 && i <= 2 && day.score >= 40) {
      tips.push({
        kind: 'sleep',
        text: `Recent sleep is short (about ${avgSleep.toFixed(1)}h a night). An early night helps more than late studying.`,
      });
    }

    let list = tips.filter(Boolean);
    if (!list.length && day.score >= 70) {
      list = [
        {
          kind: 'protect',
          text: 'A packed day, and nothing can move without making another day worse. Protect your sleep the night before and take short breaks.',
        },
      ];
    }
    return { ...day, tips: list.slice(0, 3) };
  });
}
