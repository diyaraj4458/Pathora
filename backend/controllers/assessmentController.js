import { AssessmentQuestion } from '../models/AssessmentQuestion.js';
import { Assessment } from '../models/Assessment.js';
import { Career } from '../models/Career.js';
import { CareerRecommendation } from '../models/CareerRecommendation.js';
import { generateCareerMatches } from '../services/matchingService.js';
import { generateCareerExplanations } from '../services/geminiService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getQuestions = asyncHandler(async (_req, res) => {
  const questions = await AssessmentQuestion.find({ active: true }).sort({ order: 1 });
  res.status(200).json({
    success: true,
    count: questions.length,
    questions,
  });
});

export const startAssessment = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { restart } = req.body || {};

  const activeQuestionsCount = await AssessmentQuestion.countDocuments({ active: true });
  if (activeQuestionsCount === 0) {
    throw new AppError('No assessment questions are currently available. Please contact an administrator.', 503);
  }

  if (restart) {
    await Assessment.deleteMany({ userId, status: 'in_progress' });
  } else {
    const existing = await Assessment.findOne({ userId, status: 'in_progress' }).sort({ updatedAt: -1 });
    if (existing) {
      return res.status(200).json({
        success: true,
        resumed: true,
        assessment: existing,
      });
    }
  }

  const assessment = await Assessment.create({
    userId,
    answers: [],
    currentStep: 0,
    totalQuestions: activeQuestionsCount,
    status: 'in_progress',
    startedAt: new Date(),
  });

  res.status(201).json({
    success: true,
    resumed: false,
    assessment,
  });
});

export const saveAnswers = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { answers, currentStep } = req.body;

  const assessment = await Assessment.findById(id);
  if (!assessment) {
    throw new AppError('Assessment not found.', 404);
  }
  if (String(assessment.userId) !== String(req.user._id)) {
    throw new AppError('You are not authorized to update this assessment.', 403);
  }
  if (assessment.status === 'completed') {
    throw new AppError('This assessment has already been submitted.', 400);
  }

  if (Array.isArray(answers)) {
    const answerMap = new Map(
      assessment.answers.map((a) => [String(a.questionId), a])
    );

    for (const incoming of answers) {
      if (!incoming || !incoming.questionId) continue;
      const values = Array.isArray(incoming.selectedValues)
        ? incoming.selectedValues.map((v) => String(v))
        : [];
      answerMap.set(String(incoming.questionId), {
        questionId: incoming.questionId,
        selectedValues: values,
        answeredAt: new Date(),
      });
    }

    assessment.answers = Array.from(answerMap.values()).filter(
      (a) => Array.isArray(a.selectedValues) && a.selectedValues.length > 0
    );
  }

  if (typeof currentStep === 'number' && currentStep >= 0) {
    assessment.currentStep = currentStep;
  }

  await assessment.save();

  res.status(200).json({
    success: true,
    message: 'Progress saved.',
    assessment,
  });
});

export const submitAssessment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { answers } = req.body || {};

  const assessment = await Assessment.findById(id);
  if (!assessment) {
    throw new AppError('Assessment not found.', 404);
  }
  if (String(assessment.userId) !== String(req.user._id)) {
    throw new AppError('You are not authorized to submit this assessment.', 403);
  }
  if (assessment.status === 'completed') {
    const existingRec = await CareerRecommendation.findOne({ assessmentId: assessment._id });
    return res.status(200).json({
      success: true,
      message: 'Assessment already submitted.',
      assessment,
      recommendation: existingRec,
    });
  }

  // Merge any final answers included in submit payload
  if (Array.isArray(answers) && answers.length > 0) {
    const answerMap = new Map(assessment.answers.map((a) => [String(a.questionId), a]));
    for (const incoming of answers) {
      if (!incoming?.questionId) continue;
      const values = Array.isArray(incoming.selectedValues)
        ? incoming.selectedValues.map((v) => String(v))
        : [];
      if (values.length > 0) {
        answerMap.set(String(incoming.questionId), {
          questionId: incoming.questionId,
          selectedValues: values,
          answeredAt: new Date(),
        });
      }
    }
    assessment.answers = Array.from(answerMap.values());
  }

  const [questions, careers] = await Promise.all([
    AssessmentQuestion.find({ active: true }).sort({ order: 1 }),
    Career.find({}),
  ]);

  const minRequired = questions.length <= 10 ? questions.length : Math.ceil(questions.length * 0.7);
  if (assessment.answers.length < minRequired) {
    throw new AppError(
      `Please answer at least ${minRequired} questions before submitting (currently answered: ${assessment.answers.length}).`,
      400
    );
  }

  if (careers.length === 0) {
    throw new AppError('Career catalog is empty. Please seed career profiles first.', 503);
  }

  const matchResult = generateCareerMatches({
    questions,
    answers: assessment.answers,
    careers,
  });

  const careersBySlug = new Map(careers.map((c) => [c.slug, c]));

  const aiResult = await generateCareerExplanations({
    student: req.user,
    traitProfile: matchResult.traitProfile,
    strongInterestAreas: matchResult.strongInterestAreas,
    matches: matchResult.matches,
    careersBySlug,
  });

  assessment.status = 'completed';
  assessment.completedAt = new Date();
  assessment.totalQuestions = questions.length;
  await assessment.save();

  const recommendation = await CareerRecommendation.create({
    userId: req.user._id,
    assessmentId: assessment._id,
    traitProfile: matchResult.traitProfile,
    strongInterestAreas: matchResult.strongInterestAreas,
    matches: matchResult.matches,
    additionalCareers: matchResult.additionalCareers,
    aiExplanations: aiResult.explanations,
    aiGuidanceNote: aiResult.guidanceNote,
    aiStatus: aiResult.aiStatus,
    aiStatusMessage: aiResult.aiStatusMessage,
  });

  res.status(200).json({
    success: true,
    message: 'Assessment completed and recommendations generated.',
    assessment,
    recommendation,
  });
});

export const getHistory = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const assessments = await Assessment.find({ userId }).sort({ createdAt: -1 }).lean();
  const recommendations = await CareerRecommendation.find({ userId }).sort({ createdAt: -1 }).lean();

  const recByAssessment = new Map(
    recommendations.map((rec) => [String(rec.assessmentId), rec])
  );

  const history = assessments.map((assessment) => {
    const rec = recByAssessment.get(String(assessment._id));
    return {
      _id: assessment._id,
      status: assessment.status,
      startedAt: assessment.startedAt,
      completedAt: assessment.completedAt,
      answeredCount: assessment.answers?.length || 0,
      totalQuestions: assessment.totalQuestions || 0,
      recommendationId: rec?._id || null,
      strongInterestAreas: rec?.strongInterestAreas || [],
      topMatches: (rec?.matches || []).slice(0, 3).map((m) => ({
        careerTitle: m.careerTitle,
        careerSlug: m.careerSlug,
        compatibilityScore: m.compatibilityScore,
        category: m.category,
      })),
    };
  });

  res.status(200).json({
    success: true,
    history,
  });
});
