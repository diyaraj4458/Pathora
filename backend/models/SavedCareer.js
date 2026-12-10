import mongoose from 'mongoose';

const savedCareerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    careerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Career',
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

savedCareerSchema.index({ userId: 1, careerId: 1 }, { unique: true });

export const SavedCareer = mongoose.model('SavedCareer', savedCareerSchema);
