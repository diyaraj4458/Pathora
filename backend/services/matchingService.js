import { TRAIT_KEYS, TRAIT_LABELS } from '../utils/traits.js';

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Calculates normalized 0-100 student trait scores from assessment answers and question definitions.
 * Uses per-question min/max bounds across traits so traits with different question counts stay balanced.
 */
export function computeTraitProfile(questions, answers) {
  const questionMap = new Map(questions.map((q) => [String(q._id), q]));
  const raw = Object.fromEntries(TRAIT_KEYS.map((k) => [k, 0]));
  const minBound = Object.fromEntries(TRAIT_KEYS.map((k) => [k, 0]));
  const maxBound = Object.fromEntries(TRAIT_KEYS.map((k) => [k, 0]));
  const answerEvidence = Object.fromEntries(TRAIT_KEYS.map((k) => [k, []]));

  for (const ans of answers) {
    const question = questionMap.get(String(ans.questionId));
    if (!question || !Array.isArray(ans.selectedValues) || ans.selectedValues.length === 0) {
      continue;
    }

    const selectedSet = new Set(ans.selectedValues);
    const chosenOptions = question.options.filter((opt) => selectedSet.has(opt.value));
    if (chosenOptions.length === 0) continue;

    // Accumulate raw trait weights from chosen options
    for (const opt of chosenOptions) {
      const weights = opt.traitWeights || {};
      for (const trait of TRAIT_KEYS) {
        const w = Number(weights[trait] || 0);
        raw[trait] += w;
        if (w >= 3) {
          answerEvidence[trait].push(`${question.category}: "${opt.label}"`);
        }
      }
    }

    // Calculate theoretical min/max for this question per trait
    const maxSel = question.questionType === 'multiple' ? Math.max(1, question.maxSelections || 2) : 1;

    for (const trait of TRAIT_KEYS) {
      const allWeights = question.options
        .map((opt) => Number((opt.traitWeights && opt.traitWeights[trait]) || 0))
        .sort((a, b) => b - a);

      if (question.questionType === 'multiple') {
        const topPositives = allWeights.slice(0, maxSel).filter((v) => v > 0);
        const bottomNegatives = allWeights.slice(-maxSel).filter((v) => v < 0);
        maxBound[trait] += topPositives.reduce((sum, v) => sum + v, 0);
        minBound[trait] += bottomNegatives.reduce((sum, v) => sum + v, 0);
      } else {
        const qMax = Math.max(0, allWeights[0] ?? 0);
        const qMin = Math.min(0, allWeights[allWeights.length - 1] ?? 0);
        maxBound[trait] += qMax;
        minBound[trait] += qMin;
      }
    }
  }

  const traitProfile = {};
  for (const trait of TRAIT_KEYS) {
    const span = maxBound[trait] - minBound[trait];
    if (span <= 0) {
      traitProfile[trait] = 50;
    } else {
      const normalized = ((raw[trait] - minBound[trait]) / span) * 100;
      traitProfile[trait] = clamp(Math.round(normalized), 0, 100);
    }
  }

  const strongInterestAreas = [...TRAIT_KEYS]
    .sort((a, b) => traitProfile[b] - traitProfile[a])
    .slice(0, 3)
    .map((key) => TRAIT_LABELS[key]);

  return { traitProfile, strongInterestAreas, answerEvidence };
}

/**
 * Scores a single career against the student's 0-100 traitProfile.
 */
function scoreCareer(career, traitProfile, answerEvidence) {
  const careerWeights = career.interestProfile || {};

  let dotProduct = 0;
  let studentMagSq = 0;
  let careerMagSq = 0;
  let coreWeightSum = 0;
  let coreWeightedScore = 0;

  const traitContributions = [];

  for (const trait of TRAIT_KEYS) {
    const sVal = Number(traitProfile[trait] || 0);
    const cVal = Number(careerWeights[trait] || 0);

    dotProduct += sVal * cVal;
    studentMagSq += sVal * sVal;
    careerMagSq += cVal * cVal;

    // Emphasize traits that strongly define this career (weight >= 5)
    if (cVal >= 5) {
      coreWeightSum += cVal;
      coreWeightedScore += sVal * cVal;
    }

    traitContributions.push({
      trait,
      label: TRAIT_LABELS[trait],
      contribution: sVal * cVal,
      careerWeight: cVal,
      studentScore: sVal,
    });
  }

  const denom = Math.sqrt(studentMagSq) * Math.sqrt(careerMagSq);
  const cosineScore = denom > 0 ? (dotProduct / denom) * 100 : 0;
  const coreAlignment = coreWeightSum > 0 ? coreWeightedScore / coreWeightSum : cosineScore;

  // Blend directional similarity with core-trait strength
  const rawCompatibility = 0.55 * coreAlignment + 0.45 * cosineScore;
  const compatibilityScore = clamp(Math.round(rawCompatibility), 0, 100);

  const topContributors = traitContributions
    .filter((item) => item.careerWeight >= 5)
    .sort((a, b) => b.contribution - a.contribution)
    .slice(0, 3);

  const strongTraits = topContributors.map((item) => item.label);

  // Gather up to 3 concrete supporting answer signals for these top traits
  const supportingSignals = [];
  for (const item of topContributors) {
    const evidences = answerEvidence[item.trait] || [];
    for (const ev of evidences) {
      if (!supportingSignals.includes(ev)) {
        supportingSignals.push(ev);
        break;
      }
    }
  }

  return {
    careerId: career._id,
    careerTitle: career.title,
    careerSlug: career.slug,
    category: career.category,
    compatibilityScore,
    strongTraits,
    supportingSignals,
  };
}

/**
 * Generates top 5 career matches + 4 additional exploration careers from assessment responses.
 */
export function generateCareerMatches({ questions, answers, careers }) {
  const { traitProfile, strongInterestAreas, answerEvidence } = computeTraitProfile(questions, answers);

  const scored = careers
    .map((career) => scoreCareer(career, traitProfile, answerEvidence))
    .sort((a, b) => b.compatibilityScore - a.compatibilityScore);

  const matches = scored.slice(0, 5);

  // Pick additional careers to encourage broad exploration across categories
  const remaining = scored.slice(5);
  const topCategories = new Set(matches.map((m) => m.category));
  const diverseExtras = remaining.filter((c) => !topCategories.has(c.category)).slice(0, 2);
  const extraIds = new Set(diverseExtras.map((c) => String(c.careerId)));
  const fillExtras = remaining.filter((c) => !extraIds.has(String(c.careerId))).slice(0, 4 - diverseExtras.length);

  const additionalCareers = [...diverseExtras, ...fillExtras].slice(0, 4);

  return {
    traitProfile,
    strongInterestAreas,
    matches,
    additionalCareers,
  };
}
