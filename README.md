# Burnout Forecast

**A weather forecast for your stress.** See overload coming up to 7 days ahead, before it hits.

Built solo for **Ryze Hacks 2026**, track: Student Wellbeing and Productivity.

- Live app: https://burnout-forecast.onrender.com
- Demo video: https://youtu.be/M8nkmaR2sDE

![Forecast and tips](docs/forecast-tips.png)

## What it does

- Add tasks as time blocks (date, start, end, importance 1 to 5).
- Get a 7-day forecast: sunny, cloudy, rainy or stormy.
- Busy days carry fatigue into the next ones, and late-night work counts extra.
- Tap a day to see **why** it got its rating and **what you can do** about it.
- A 10-second daily check-in (mood, energy, sleep) sharpens the forecast.
- No signup. You start as a guest, and you can export or delete all your data at any time.

It gives early warning to reduce burnout risk. It is a planning aid, not medical advice.

| Stormy week, dark mode | Phone |
| --- | --- |
| ![Dark mode](docs/stormy-dark.png) | ![Phone](docs/phone-today.png) |

## How the forecast works

Each day gets a stress score from 0 to 100, scaled by a per-user sensitivity:

| Part | Max | What it measures |
| --- | --- | --- |
| Workload | 50 | Scheduled hours weighted by importance, plus a bonus for work after 22:00 or before 06:00 |
| Fatigue carryover | 25 | Half of the previous day's fatigue and load carries into the next day |
| Body state | 25 | Sleep debt against 7.5h and low mood or energy from your last 3 check-ins, fading each day |

Labels: under 30 sunny, under 50 cloudy, under 70 rainy, otherwise stormy.

**Tips are verified, not generic.** Each suggestion (move a task, start earlier, take a break, protect your sleep) is checked by re-running the forecast with that change. A task is only moved if the day it leaves improves by at least 5 points, the target day stays under 60, and the week does not get worse. Importance 5 tasks are never moved.

![Why this forecast](docs/why.png)

## Privacy

- Guest-first: the browser creates an anonymous ID, there is no email or password.
- No third-party trackers or external fonts (Inter is bundled).
- One click to download your data as JSON, and one to delete everything.

## Tech

React 19, Vite, Tailwind CSS v4, Node.js, Express, Mongoose, MongoDB Atlas. ES modules throughout.

## Run it locally

Server (needs MongoDB, local or Atlas):

    cd server
    cp .env.example .env     # set MONGODB_URI
    npm install
    npm run dev

Client (second terminal):

    cd client
    npm install
    npm run dev              # http://localhost:5173

## Deploy (single service)

Express serves the built React app and the API from one URL.

1. Create a free MongoDB Atlas M0 cluster, add a database user, allow `0.0.0.0/0` under Network Access, and copy the connection string with `/burnout-forecast` as the database name.
2. Push this repo to GitHub.
3. On Render, create a Blueprint from the repo (uses `render.yaml`), or a Web Service with build `npm run build` and start `npm start`. Set `MONGODB_URI`.
4. Health check path: `/api/health`.

The free Render tier sleeps after about 15 minutes idle, so ping `/api/health` with a free uptime monitor to keep it warm.

## What's next

- Learn your personal sensitivity from "too harsh / too soft" feedback.
- A "storm warning" reminder the day before a stormy day.
- Calendar (.ics) import and an installable phone app.
