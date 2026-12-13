import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import { guestAuth } from './middleware/guestAuth.js';
import tasksRouter from './routes/tasks.js';
import checkinsRouter from './routes/checkins.js';
import forecastRouter from './routes/forecast.js';
import meRouter from './routes/me.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'burnout-forecast' });
});

app.use('/api/tasks', guestAuth, tasksRouter);
app.use('/api/checkins', guestAuth, checkinsRouter);
app.use('/api/forecast', guestAuth, forecastRouter);
app.use('/api/me', guestAuth, meRouter);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

app.use((err, req, res, next) => {
  // Bad input from the client (failed schema validation, malformed values)
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

try {
  await connectDB(process.env.MONGODB_URI);
  app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
} catch (err) {
  console.error('Failed to start:', err.message);
  process.exit(1);
}
