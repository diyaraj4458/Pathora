import { Career } from '../models/Career.js';
import { CAREER_CATEGORIES } from '../utils/traits.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getCareers = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const query = {};

  if (category && category !== 'All') {
    query.category = category;
  }

  if (search && String(search).trim().length > 0) {
    const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    query.$or = [
      { title: regex },
      { shortDescription: regex },
      { description: regex },
      { interestTags: regex },
      { skills: regex },
      { relevantSubjects: regex },
    ];
  }

  const careers = await Career.find(query).sort({ category: 1, title: 1 }).lean();

  res.status(200).json({
    success: true,
    count: careers.length,
    careers,
  });
});

export const getCategories = asyncHandler(async (_req, res) => {
  const counts = await Career.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);

  const countMap = new Map(counts.map((c) => [c._id, c.count]));
  const categories = CAREER_CATEGORIES.map((name) => ({
    name,
    count: countMap.get(name) || 0,
  }));

  res.status(200).json({
    success: true,
    categories,
  });
});

export const getCareerBySlug = asyncHandler(async (req, res) => {
  const career = await Career.findOne({ slug: req.params.slug.toLowerCase() }).lean();
  if (!career) {
    throw new AppError('Career profile not found.', 404);
  }

  // Fetch related careers in the catalog if titles match
  const relatedProfiles = career.relatedCareers?.length
    ? await Career.find({ title: { $in: career.relatedCareers } })
        .select('title slug category shortDescription')
        .lean()
    : [];

  res.status(200).json({
    success: true,
    career,
    relatedProfiles,
  });
});
