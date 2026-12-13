import mongoose from 'mongoose';

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

// A task is a block of time on one day: "Physics revision, Sat 10:00 to 14:00".
const taskSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    date: { type: String, required: true, match: [DAY, 'Date must be YYYY-MM-DD'] },
    startTime: { type: String, required: true, match: [TIME, 'Start time must be HH:MM'] },
    endTime: { type: String, required: true, match: [TIME, 'End time must be HH:MM'] },
    importance: { type: Number, default: 3, min: 1, max: 5 },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Runs on create and on save(), so edits are checked too
taskSchema.pre('validate', function (next) {
  if (TIME.test(this.startTime ?? '') && TIME.test(this.endTime ?? '')) {
    if (toMinutes(this.endTime) <= toMinutes(this.startTime)) {
      this.invalidate('endTime', 'End time must be after the start time');
    }
  }
  next();
});

export default mongoose.model('Task', taskSchema);
