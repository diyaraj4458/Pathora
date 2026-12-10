import { env, isGeminiConfigured } from '../config/env.js';
import { Career } from '../models/Career.js';
import { CareerRecommendation } from '../models/CareerRecommendation.js';
import {
  chatWithCareerAssistant,
  generateCareerExplanations,
} from '../services/geminiService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAiStatus = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    configured: isGeminiConfigured(),
    model: env.geminiModel,
  });
});

export const regenerateCareerExplanation = asyncHandler(async (req, res) => {
  const { recommendationId } = req.body;

  const recommendation = recommendationId
    ? await CareerRecommendation.findById(recommendationId)
    : await CareerRecommendation.findOne({ userId: req.user._id }).sort({ createdAt: -1 });

  if (!recommendation) {
    throw new AppError('No assessment recommendation found. Please complete an assessment first.', 404);
  }

  if (String(recommendation.userId) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to access this recommendation.', 403);
  }

  const slugs = recommendation.matches.map((m) => m.careerSlug);
  const careers = await Career.find({ slug: { $in: slugs } }).lean();
  const careersBySlug = new Map(careers.map((c) => [c.slug, c]));

  const aiResult = await generateCareerExplanations({
    student: req.user,
    traitProfile: recommendation.traitProfile,
    strongInterestAreas: recommendation.strongInterestAreas,
    matches: recommendation.matches,
    careersBySlug,
  });

  recommendation.aiExplanations = aiResult.explanations;
  recommendation.aiGuidanceNote = aiResult.guidanceNote;
  recommendation.aiStatus = aiResult.aiStatus;
  recommendation.aiStatusMessage = aiResult.aiStatusMessage;
  await recommendation.save();

  res.status(200).json({
    success: true,
    aiStatus: aiResult.aiStatus,
    aiStatusMessage: aiResult.aiStatusMessage,
    recommendation,
  });
});

export const chat = asyncHandler(async (req, res) => {
  const { message, history } = req.body;

  const [careersCatalog, latestRecommendation] = await Promise.all([
    Career.find({}).select('title slug category shortDescription relevantSubjects skills educationPaths interestTags').lean(),
    CareerRecommendation.findOne({ userId: req.user._id }).sort({ createdAt: -1 }).lean(),
  ]);

  const result = await chatWithCareerAssistant({
    student: req.user,
    message: message.trim(),
    history,
    careersCatalog,
    latestRecommendation,
  });

  res.status(200).json({
    success: true,
    ...result,
  });
});
