import mongoose from 'mongoose';

const checkInSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    // 'YYYY-MM-DD'. One check-in per user per day (re-submitting updates it).
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    mood: { type: Number, required: true, min: 1, max: 5 },
    energy: { type: Number, required: true, min: 1, max: 5 },
    sleepHours: { type: Number, required: true, min: 0, max: 14 },
  },
  { timestamps: true }
);

checkInSchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.model('CheckIn', checkInSchema);
