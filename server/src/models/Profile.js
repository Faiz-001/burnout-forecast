import mongoose from 'mongoose';

// Per-user settings. `sensitivity` scales forecast scores and is nudged by
// "forecast was too harsh / too soft" feedback (added in a later batch).
const profileSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true },
    sensitivity: { type: Number, default: 1, min: 0.6, max: 1.5 },
  },
  { timestamps: true }
);

export default mongoose.model('Profile', profileSchema);
