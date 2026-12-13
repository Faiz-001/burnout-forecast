import { Router } from 'express';
import Task from '../models/Task.js';
import CheckIn from '../models/CheckIn.js';
import Profile from '../models/Profile.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();

// Everything we hold about this guest, as JSON they can keep
router.get(
  '/export',
  asyncHandler(async (req, res) => {
    const [tasks, checkIns, profile] = await Promise.all([
      Task.find({ userId: req.userId }).sort({ date: 1, startTime: 1 }).lean(),
      CheckIn.find({ userId: req.userId }).sort({ date: 1 }).lean(),
      Profile.findOne({ userId: req.userId }).lean(),
    ]);

    // Drop internal fields; the user does not need them
    const clean = ({ userId, __v, _id, ...rest }) => rest;

    res.json({
      exportedAt: new Date().toISOString(),
      tasks: tasks.map(clean),
      checkIns: checkIns.map(clean),
      settings: profile ? { sensitivity: profile.sensitivity } : null,
    });
  })
);

// Permanently delete everything tied to this guest ID
router.delete(
  '/',
  asyncHandler(async (req, res) => {
    await Promise.all([
      Task.deleteMany({ userId: req.userId }),
      CheckIn.deleteMany({ userId: req.userId }),
      Profile.deleteMany({ userId: req.userId }),
    ]);
    res.status(204).end();
  })
);

export default router;
