// Guest-first identity: a UUID kept in localStorage, sent as X-Guest-Id on every request.
const STORAGE_KEY = 'bf_guest_id';

export function getGuestId() {
  try {
    let id = localStorage.getItem(STORAGE_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(STORAGE_KEY, id);
    }
    return id;
  } catch {
    // Storage blocked (private mode etc.): fall back to an ID that lasts for this page load
    return (getGuestId.memory ??= crypto.randomUUID());
  }
}

// Forget this browser's guest ID (used after "Delete my data"), so the next visit starts fresh
export function resetGuestId() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // storage blocked: nothing saved to remove
  }
  getGuestId.memory = undefined;
}

// The user's local calendar day as YYYY-MM-DD, so forecasts line up with their own "today"
export function localDay(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

async function request(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-Guest-Id': getGuestId(),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Can't reach the server. Check your connection and try again.");
  }

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (data.error) throw new Error(data.error);
    throw new Error(
      res.status >= 500
        ? "The server isn't responding right now. Please try again in a moment."
        : `Something went wrong (${res.status}).`
    );
  }
  return data;
}

export const api = {
  getTasks: () => request('/tasks'),
  createTask: (task) => request('/tasks', { method: 'POST', body: task }),
  updateTask: (id, changes) => request(`/tasks/${id}`, { method: 'PATCH', body: changes }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),

  getCheckIns: () => request('/checkins'),
  saveCheckIn: (checkIn) => request('/checkins', { method: 'PUT', body: { date: localDay(), ...checkIn } }),

  getForecast: () => request(`/forecast?today=${localDay()}`),

  exportMyData: () => request('/me/export'),
  deleteMyData: () => request('/me', { method: 'DELETE' }),
};
