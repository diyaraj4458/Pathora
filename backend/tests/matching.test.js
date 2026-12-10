import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeTraitProfile, generateCareerMatches } from '../services/matchingService.js';
import { validateExplanationsPayload } from '../services/geminiService.js';
import { CAREERS_SEED_DATA } from '../seed/careersData.js';
import { QUESTIONS_SEED_DATA } from '../seed/questionsData.js';

describe('Career Matching Engine', () => {
  const questionsWithIds = QUESTIONS_SEED_DATA.map((q, idx) => ({
    ...q,
    _id: `q-${idx + 1}`,
  }));

  const careersWithIds = CAREERS_SEED_DATA.map((c, idx) => ({
    ...c,
    _id: `c-${idx + 1}`,
  }));

  it('normalizes trait scores into 0-100 scale across all 10 dimensions', () => {
    const answers = questionsWithIds.map((q) => ({
      questionId: q._id,
      selectedValues: [q.options[0].value],
    }));

    const { traitProfile, strongInterestAreas } = computeTraitProfile(questionsWithIds, answers);
    assert.equal(Object.keys(traitProfile).length, 10);
    for (const val of Object.values(traitProfile)) {
      assert.ok(val >= 0 && val <= 100, `Expected 0-100 score, got ${val}`);
    }
    assert.equal(strongInterestAreas.length, 3);
  });

  it('recommends analytical/technical careers for strongly analytical & coding-oriented profiles', () => {
    const answers = questionsWithIds.map((q) => {
      // Pick options with highest analytical + technical + research weights
      const sorted = [...q.options].sort((a, b) => {
        const scoreA =
          (a.traitWeights?.analytical || 0) +
          (a.traitWeights?.technical || 0) +
          (a.traitWeights?.research || 0);
        const scoreB =
          (b.traitWeights?.analytical || 0) +
          (b.traitWeights?.technical || 0) +
          (b.traitWeights?.research || 0);
        return scoreB - scoreA;
      });
      return {
        questionId: q._id,
        selectedValues: [sorted[0].value],
      };
    });

    const result = generateCareerMatches({
      questions: questionsWithIds,
      answers,
      careers: careersWithIds,
    });

    assert.equal(result.matches.length, 5);
    assert.equal(result.additionalCareers.length, 4);

    const topSlugs = result.matches.map((m) => m.careerSlug);
    assert.ok(
      topSlugs.includes('data-science') || topSlugs.includes('computer-science'),
      `Expected data-science or computer-science in top matches, got: ${topSlugs.join(', ')}`
    );

    // Ensure compatibility scores are descending and within 0-100
    for (let i = 0; i < result.matches.length; i += 1) {
      assert.ok(result.matches[i].compatibilityScore >= 0 && result.matches[i].compatibilityScore <= 100);
      if (i > 0) {
        assert.ok(result.matches[i - 1].compatibilityScore >= result.matches[i].compatibilityScore);
      }
    }
  });

  it('recommends creative/communication careers for strongly creative & storytelling profiles', () => {
    const answers = questionsWithIds.map((q) => {
      const sorted = [...q.options].sort((a, b) => {
        const scoreA = (a.traitWeights?.creative || 0) + (a.traitWeights?.communication || 0);
        const scoreB = (b.traitWeights?.creative || 0) + (b.traitWeights?.communication || 0);
        return scoreB - scoreA;
      });
      return {
        questionId: q._id,
        selectedValues: [sorted[0].value],
      };
    });

    const result = generateCareerMatches({
      questions: questionsWithIds,
      answers,
      careers: careersWithIds,
    });

    const topCategories = result.matches.map((m) => m.category);
    assert.ok(
      topCategories.includes('Creative & Media'),
      `Expected Creative & Media in top matches, got: ${topCategories.join(', ')}`
    );
  });
});

describe('Gemini AI Output Validation', () => {
  it('validates structured AI explanation JSON and rejects malformed output', () => {
    assert.throws(() => validateExplanationsPayload(null, []));
    assert.throws(() => validateExplanationsPayload({ explanations: [] }, []));

    const valid = validateExplanationsPayload(
      {
        guidanceNote: 'Explore these options and discuss with parents and teachers.',
        explanations: [
          {
            careerSlug: 'data-science',
            careerTitle: 'Data Science & Analytics',
            overview: 'Work with data and statistics.',
            whyItMatches: 'You enjoy logical patterns.',
            supportingPreferences: ['Analytical thinking'],
            skillsRequired: ['Statistics', 'Python'],
            relevantSchoolSubjects: ['Mathematics'],
            indianEducationPathways: ['B.Sc. Statistics or B.Tech'],
            possibleUndergraduateCourses: ['B.Sc. Data Science'],
            relatedAlternatives: ['Economics'],
            thingsToExplore: ['Analyze sports data'],
          },
        ],
      },
      [{ careerSlug: 'data-science' }]
    );

    assert.equal(valid.explanations.length, 1);
    assert.equal(valid.explanations[0].careerSlug, 'data-science');
  });
});
