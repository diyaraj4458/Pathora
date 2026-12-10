import { SavedCareer } from '../models/SavedCareer.js';
import { Career } from '../models/Career.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getSavedCareers = asyncHandler(async (req, res) => {
  const saved = await SavedCareer.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .populate('careerId')
    .lean();

  const items = saved
    .filter((entry) => entry.careerId)
    .map((entry) => ({
      _id: entry._id,
      savedAt: entry.createdAt,
      career: entry.careerId,
    }));

  res.status(200).json({
    success: true,
    count: items.length,
    savedCareers: items,
  });
});

export const saveCareer = asyncHandler(async (req, res) => {
  const { careerId } = req.params;
  const career = await Career.findById(careerId);
  if (!career) {
    throw new AppError('Career not found.', 404);
  }

  const saved = await SavedCareer.findOneAndUpdate(
    { userId: req.user._id, careerId: career._id },
    { $setOnInsert: { userId: req.user._id, careerId: career._id, createdAt: new Date() } },
    { upsert: true, new: true }
  );

  res.status(201).json({
    success: true,
    message: `${career.title} saved to your bookmarks.`,
    savedCareer: saved,
  });
});

export const removeSavedCareer = asyncHandler(async (req, res) => {
  const { careerId } = req.params;
  const deleted = await SavedCareer.findOneAndDelete({
    userId: req.user._id,
    careerId,
  });

  if (!deleted) {
    throw new AppError('Saved career bookmark not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Removed from saved careers.',
  });
});
