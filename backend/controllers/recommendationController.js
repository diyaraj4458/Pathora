import { CareerRecommendation } from '../models/CareerRecommendation.js';
import { Career } from '../models/Career.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function enrichRecommendation(recDoc) {
  if (!recDoc) return null;
  const rec = recDoc.toObject ? recDoc.toObject() : recDoc;
  const slugs = [
    ...(rec.matches || []).map((m) => m.careerSlug),
    ...(rec.additionalCareers || []).map((m) => m.careerSlug),
  ];
  const careers = await Career.find({ slug: { $in: slugs } }).lean();
  const careerMap = new Map(careers.map((c) => [c.slug, c]));

  rec.matches = (rec.matches || []).map((m) => ({
    ...m,
    careerDetails: careerMap.get(m.careerSlug) || null,
  }));

  rec.additionalCareers = (rec.additionalCareers || []).map((m) => ({
    ...m,
    careerDetails: careerMap.get(m.careerSlug) || null,
  }));

  return rec;
}

export const getLatestRecommendation = asyncHandler(async (req, res) => {
  const latest = await CareerRecommendation.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
  if (!latest) {
    return res.status(200).json({
      success: true,
      recommendation: null,
    });
  }

  const enriched = await enrichRecommendation(latest);
  res.status(200).json({
    success: true,
    recommendation: enriched,
  });
});

export const getRecommendationById = asyncHandler(async (req, res) => {
  const rec = await CareerRecommendation.findById(req.params.id);
  if (!rec) {
    throw new AppError('Career recommendation not found.', 404);
  }
  if (String(rec.userId) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('You do not have access to this recommendation.', 403);
  }

  const enriched = await enrichRecommendation(rec);
  res.status(200).json({
    success: true,
    recommendation: enriched,
  });
});
