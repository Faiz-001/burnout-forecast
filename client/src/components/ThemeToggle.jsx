import { useState } from 'react';

export default function ThemeToggle() {
  // index.html already applied the right class before first paint, so read it back
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('bf_theme', next ? 'dark' : 'light');
    } catch {
      // storage blocked: the theme still changes for this visit
    }
    setDark(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="card flex h-10 w-10 items-center justify-center text-lg transition hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
    >
      <span aria-hidden="true">{dark ? '☀️' : '🌙'}</span>
    </button>
  );
}
