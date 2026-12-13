import { Router } from 'express';
import Task from '../models/Task.js';
import CheckIn from '../models/CheckIn.js';
import Profile from '../models/Profile.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { computeForecast, toDay } from '../services/stress.js';
import { addTips } from '../services/tips.js';

const router = Router();
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

// GET /api/forecast?today=YYYY-MM-DD   (today is optional; pass the user's local date)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const today = DAY_RE.test(req.query.today || '') ? req.query.today : toDay(new Date());

    const [tasks, checkIns, profile] = await Promise.all([
      Task.find({ userId: req.userId, completed: false }).lean(),
      CheckIn.find({ userId: req.userId }).sort({ date: -1 }).limit(3).lean(),
      Profile.findOne({ userId: req.userId }).lean(),
    ]);

    const sensitivity = profile?.sensitivity ?? 1;
    const base = computeForecast({ tasks, checkIns, startDate: today, days: 7, sensitivity });
    const forecast = addTips({ tasks, checkIns, forecast: base, startDate: today, sensitivity });

    res.json({ today, forecast });
  })
);

export default router;
