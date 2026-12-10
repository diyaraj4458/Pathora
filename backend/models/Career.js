import mongoose from 'mongoose';
import { CAREER_CATEGORIES, TRAIT_KEYS } from '../utils/traits.js';

const interestProfileSchema = new mongoose.Schema(
  Object.fromEntries(
    TRAIT_KEYS.map((key) => [
      key,
      {
        type: Number,
        default: 0,
        min: 0,
        max: 10,
      },
    ])
  ),
  { _id: false }
);

const roadmapSchema = new mongoose.Schema(
  {
    class9_10: { type: [String], default: [] },
    class11_12: { type: [String], default: [] },
    after12: { type: [String], default: [] },
    higherEducation: { type: [String], default: [] },
  },
  { _id: false }
);

const careerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Career title is required'],
      trim: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: [true, 'Career slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Career category is required'],
      enum: CAREER_CATEGORIES,
      index: true,
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
      maxlength: 260,
    },
    description: {
      type: String,
      required: [true, 'Career description is required'],
      trim: true,
    },
    whatProfessionalsDo: {
      type: [String],
      default: [],
    },
    interestProfile: {
      type: interestProfileSchema,
      default: () => ({}),
    },
    interestTags: {
      type: [String],
      default: [],
    },
    skills: {
      type: [String],
      default: [],
    },
    relevantSubjects: {
      type: [String],
      default: [],
    },
    educationPaths: {
      type: [String],
      default: [],
    },
    relatedCareers: {
      type: [String],
      default: [],
    },
    furtherExploration: {
      type: [String],
      default: [],
    },
    roadmap: {
      type: roadmapSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

careerSchema.index({
  title: 'text',
  shortDescription: 'text',
  description: 'text',
  interestTags: 'text',
  skills: 'text',
});

export const Career = mongoose.model('Career', careerSchema);
