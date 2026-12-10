import { User } from '../models/User.js';
import { Career } from '../models/Career.js';
import { Assessment } from '../models/Assessment.js';
import { AssessmentQuestion } from '../models/AssessmentQuestion.js';
import { CareerRecommendation } from '../models/CareerRecommendation.js';
import { SavedCareer } from '../models/SavedCareer.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAdminStats = asyncHandler(async (_req, res) => {
  const [
    totalStudents,
    totalCareers,
    totalQuestions,
    activeQuestions,
    completedAssessments,
    inProgressAssessments,
    totalRecommendations,
    totalSavedCareers,
    classDistribution,
    careerCategories,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    Career.countDocuments({}),
    AssessmentQuestion.countDocuments({}),
    AssessmentQuestion.countDocuments({ active: true }),
    Assessment.countDocuments({ status: 'completed' }),
    Assessment.countDocuments({ status: 'in_progress' }),
    CareerRecommendation.countDocuments({}),
    SavedCareer.countDocuments({}),
    User.aggregate([
      { $match: { role: 'student' } },
      { $group: { _id: '$classLevel', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Career.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
  ]);

  res.status(200).json({
    success: true,
    stats: {
      totalStudents,
      totalCareers,
      totalQuestions,
      activeQuestions,
      completedAssessments,
      inProgressAssessments,
      totalRecommendations,
      totalSavedCareers,
      classDistribution: classDistribution.map((c) => ({ classLevel: c._id, count: c.count })),
      careerCategories: careerCategories.map((c) => ({ category: c._id, count: c.count })),
    },
  });
});

export const getStudents = asyncHandler(async (_req, res) => {
  // Privacy-conscious projection: never expose passwordHash or individual assessment answers
  const students = await User.find({ role: 'student' })
    .select('name email classLevel interests consentAccepted createdAt')
    .sort({ createdAt: -1 })
    .lean();

  const assessmentCounts = await Assessment.aggregate([
    { $match: { status: 'completed' } },
    { $group: { _id: '$userId', completedCount: { $sum: 1 } } },
  ]);
  const countMap = new Map(assessmentCounts.map((a) => [String(a._id), a.completedCount]));

  const enriched = students.map((s) => ({
    ...s,
    completedAssessments: countMap.get(String(s._id)) || 0,
  }));

  res.status(200).json({
    success: true,
    count: enriched.length,
    students: enriched,
  });
});

// ==================== CAREER CRUD ====================
export const createCareer = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (!payload.slug && payload.title) {
    payload.slug = payload.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  const career = await Career.create(payload);
  res.status(201).json({
    success: true,
    message: 'Career profile created.',
    career,
  });
});

export const updateCareer = asyncHandler(async (req, res) => {
  const career = await Career.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!career) {
    throw new AppError('Career profile not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Career profile updated.',
    career,
  });
});

export const deleteCareer = asyncHandler(async (req, res) => {
  const career = await Career.findByIdAndDelete(req.params.id);
  if (!career) {
    throw new AppError('Career profile not found.', 404);
  }

  await SavedCareer.deleteMany({ careerId: career._id });

  res.status(200).json({
    success: true,
    message: 'Career profile deleted.',
  });
});

// ==================== QUESTION CRUD ====================
export const getAllQuestionsAdmin = asyncHandler(async (_req, res) => {
  const questions = await AssessmentQuestion.find({}).sort({ order: 1 }).lean();
  res.status(200).json({
    success: true,
    count: questions.length,
    questions,
  });
});

export const createQuestion = asyncHandler(async (req, res) => {
  const question = await AssessmentQuestion.create(req.body);
  res.status(201).json({
    success: true,
    message: 'Assessment question created.',
    question,
  });
});

export const updateQuestion = asyncHandler(async (req, res) => {
  const question = await AssessmentQuestion.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!question) {
    throw new AppError('Assessment question not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Assessment question updated.',
    question,
  });
});

export const deleteQuestion = asyncHandler(async (req, res) => {
  const question = await AssessmentQuestion.findByIdAndDelete(req.params.id);
  if (!question) {
    throw new AppError('Assessment question not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Assessment question deleted.',
  });
});
