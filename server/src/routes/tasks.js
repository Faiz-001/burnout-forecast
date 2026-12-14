import { Router } from 'express';
import mongoose from 'mongoose';
import Task from '../models/Task.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();
const MAX_TASKS = 300;
const EDITABLE =['title', 'date', 'startTime', 'endTime', 'importance', 'completed'];

const pick = (body) =>
  Object.fromEntries(EDITABLE.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

const validId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id)
    ? next()
    : res.status(400).json({ error: 'Invalid task id' });

router.get(
  '/',
  asyncHandler(async (req, res) => {
    // `date` filter hides any leftover tasks saved before start/end times existed
    const tasks = await Task.find({ userId: req.userId, date: { $exists: true } }).sort({
      date: 1,
      startTime: 1,
    });
    res.json(tasks);
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    // Keeps a single anonymous user from filling the free database
    if ((await Task.countDocuments({ userId: req.userId })) >= MAX_TASKS) {
      return res.status(400).json({ error: `Task limit reached (${MAX_TASKS}). Delete some tasks first.` });
    }
    const task = await Task.create({ ...pick(req.body), userId: req.userId });
    res.status(201).json(task);
  })
);

// Load, change, save: that way the "end after start" check sees the final values
router.patch(
  '/:id',
  validId,
  asyncHandler(async (req, res) => {
    const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
    if (!task) return res.status(404).json({ error: 'Task not found' });
    task.set(pick(req.body));
    await task.save();
    res.json(task);
  })
);

router.delete(
  '/:id',
  validId,
  asyncHandler(async (req, res) => {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.status(204).end();
  })
);

export default router;
