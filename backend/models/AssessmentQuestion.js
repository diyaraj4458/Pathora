import mongoose from 'mongoose';
import { QUESTION_CATEGORIES, QUESTION_TYPES, TRAIT_KEYS } from '../utils/traits.js';

const traitWeightsSchema = new mongoose.Schema(
  Object.fromEntries(
    TRAIT_KEYS.map((key) => [
      key,
      {
        type: Number,
        default: 0,
        min: -5,
        max: 10,
      },
    ])
  ),
  { _id: false }
);

const optionSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: true,
      trim: true,
    },
    value: {
      type: String,
      required: true,
      trim: true,
    },
    traitWeights: {
      type: traitWeightsSchema,
      default: () => ({}),
    },
  },
  { _id: false }
);

const assessmentQuestionSchema = new mongoose.Schema(
  {
    questionText: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
      maxlength: 400,
    },
    helperText: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Question category is required'],
      enum: QUESTION_CATEGORIES,
    },
    questionType: {
      type: String,
      required: true,
      enum: QUESTION_TYPES,
    },
    options: {
      type: [optionSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 2,
        message: 'Each question must have at least 2 options',
      },
    },
    maxSelections: {
      type: Number,
      default: 1,
      min: 1,
      max: 5,
    },
    active: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  {
    timestamps: true,
  }
);

assessmentQuestionSchema.index({ active: 1, order: 1 });
assessmentQuestionSchema.index({ category: 1 });

export const AssessmentQuestion = mongoose.model('AssessmentQuestion', assessmentQuestionSchema);
