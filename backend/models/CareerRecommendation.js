import mongoose from 'mongoose';
import { TRAIT_KEYS } from '../utils/traits.js';

const traitScoreSchema = new mongoose.Schema(
  Object.fromEntries(
    TRAIT_KEYS.map((key) => [
      key,
      {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
      },
    ])
  ),
  { _id: false }
);

const matchItemSchema = new mongoose.Schema(
  {
    careerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Career',
      required: true,
    },
    careerTitle: {
      type: String,
      required: true,
    },
    careerSlug: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    compatibilityScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    strongTraits: {
      type: [String],
      default: [],
    },
    supportingSignals: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

const aiExplanationSchema = new mongoose.Schema(
  {
    careerSlug: String,
    careerTitle: String,
    overview: String,
    whyItMatches: String,
    supportingPreferences: [String],
    skillsRequired: [String],
    relevantSchoolSubjects: [String],
    indianEducationPathways: [String],
    possibleUndergraduateCourses: [String],
    relatedAlternatives: [String],
    thingsToExplore: [String],
  },
  { _id: false }
);

const careerRecommendationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assessment',
      required: true,
      unique: true,
    },
    traitProfile: {
      type: traitScoreSchema,
      default: () => ({}),
    },
    strongInterestAreas: {
      type: [String],
      default: [],
    },
    matches: {
      type: [matchItemSchema],
      default: [],
    },
    additionalCareers: {
      type: [matchItemSchema],
      default: [],
    },
    aiExplanations: {
      type: [aiExplanationSchema],
      default: [],
    },
    aiGuidanceNote: {
      type: String,
      default: '',
    },
    aiStatus: {
      type: String,
      enum: ['pending', 'generated', 'not_configured', 'unavailable'],
      default: 'pending',
    },
    aiStatusMessage: {
      type: String,
      default: '',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

careerRecommendationSchema.index({ userId: 1, createdAt: -1 });

export const CareerRecommendation = mongoose.model('CareerRecommendation', careerRecommendationSchema);
