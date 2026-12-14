import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { guestAuth } from './middleware/guestAuth.js';
import tasksRouter from './routes/tasks.js';
import checkinsRouter from './routes/checkins.js';
import forecastRouter from './routes/forecast.js';
import meRouter from './routes/me.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(here, '../../client/dist');

const app = express();
app.disable('x-powered-by');

// Light security headers (the page loads nothing from other sites)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

// In production the client is served by this same server, so CORS only matters in local dev
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'burnout-forecast' });
});

app.use('/api/tasks', guestAuth, tasksRouter);
app.use('/api/checkins', guestAuth, checkinsRouter);
app.use('/api/forecast', guestAuth, forecastRouter);
app.use('/api/me', guestAuth, meRouter);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Serve the built React app when it exists (after `npm run build`)
if (fs.existsSync(path.join(clientDist, 'index.html'))) {
  app.use(
    express.static(clientDist, {
      index: false,
      setHeaders(res, file) {
        // Built files have hashed names, so they can be cached for a long time; the HTML must not be
        res.setHeader(
          'Cache-Control',
          file.endsWith('.html') ? 'no-cache' : 'public, max-age=31536000, immutable'
        );
      },
    })
  );
  app.get('*', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

app.use((err, req, res, next) => {
  // Bad input from the client (failed schema validation, malformed values)
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

export default app;
