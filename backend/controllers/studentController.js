import { User } from '../models/User.js';
import { Assessment } from '../models/Assessment.js';
import { CareerRecommendation } from '../models/CareerRecommendation.js';
import { SavedCareer } from '../models/SavedCareer.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getProfile = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [inProgressAssessment, latestCompleted, latestRecommendation, savedCount, completedCount] =
    await Promise.all([
      Assessment.findOne({ userId, status: 'in_progress' }).sort({ updatedAt: -1 }),
      Assessment.findOne({ userId, status: 'completed' }).sort({ completedAt: -1 }),
      CareerRecommendation.findOne({ userId }).sort({ createdAt: -1 }),
      SavedCareer.countDocuments({ userId }),
      Assessment.countDocuments({ userId, status: 'completed' }),
    ]);

  let assessmentStatus = 'not_started';
  if (inProgressAssessment) {
    assessmentStatus = 'in_progress';
  } else if (latestCompleted) {
    assessmentStatus = 'completed';
  }

  res.status(200).json({
    success: true,
    user: req.user.toJSON(),
    summary: {
      assessmentStatus,
      inProgressAssessmentId: inProgressAssessment?._id || null,
      inProgressAnsweredCount: inProgressAssessment?.answers?.length || 0,
      inProgressTotalQuestions: inProgressAssessment?.totalQuestions || 0,
      latestCompletedAt: latestCompleted?.completedAt || null,
      latestRecommendationId: latestRecommendation?._id || null,
      completedAssessmentsCount: completedCount,
      savedCareersCount: savedCount,
    },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, classLevel, interests } = req.body;
  const updates = {};

  if (typeof name === 'string' && name.trim().length >= 2) {
    updates.name = name.trim();
  }
  if (classLevel !== undefined) {
    const parsedClass = Number(classLevel);
    if (![9, 10, 11, 12].includes(parsedClass)) {
      throw new AppError('Class level must be 9, 10, 11, or 12.', 400);
    }
    updates.classLevel = parsedClass;
  }
  if (Array.isArray(interests)) {
    updates.interests = interests
      .map((item) => String(item).trim())
      .filter(Boolean)
      .slice(0, 12);
  }

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: updated.toJSON(),
  });
});
