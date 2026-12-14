import { Router } from 'express';
import CheckIn from '../models/CheckIn.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { toDay } from '../services/stress.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const checkIns = await CheckIn.find({ userId: req.userId }).sort({ date: -1 }).limit(14);
    res.json(checkIns);
  })
);

// Upsert: submitting again for the same day updates it.
// The client can send its own local `date` so time zones don't shift the day.
router.put(
  '/',
  asyncHandler(async (req, res) => {
    const { mood, energy, sleepHours } = req.body;
    const date = req.body.date || toDay(new Date());

    const checkIn = await CheckIn.findOneAndUpdate(
      { userId: req.userId, date },
      { mood, energy, sleepHours },
      { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.json(checkIn);
  })
);

export default router;
