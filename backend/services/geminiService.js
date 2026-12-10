import { GoogleGenAI, Type } from '@google/genai';
import { env, isGeminiConfigured } from '../config/env.js';
import { TRAIT_LABELS } from '../utils/traits.js';

let cachedClient = null;

function getGeminiClient() {
  if (!isGeminiConfigured()) return null;
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return cachedClient;
}

const explanationResponseSchema = {
  type: Type.OBJECT,
  properties: {
    guidanceNote: {
      type: Type.STRING,
      description:
        'A warm, student-friendly note reminding the student that these suggestions reflect interest alignment, not guaranteed success, and encouraging discussion with parents, teachers, or school counselors.',
    },
    explanations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          careerSlug: { type: Type.STRING },
          careerTitle: { type: Type.STRING },
          overview: { type: Type.STRING },
          whyItMatches: { type: Type.STRING },
          supportingPreferences: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          skillsRequired: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          relevantSchoolSubjects: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          indianEducationPathways: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          possibleUndergraduateCourses: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          relatedAlternatives: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          thingsToExplore: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: [
          'careerSlug',
          'careerTitle',
          'overview',
          'whyItMatches',
          'supportingPreferences',
          'skillsRequired',
          'relevantSchoolSubjects',
          'indianEducationPathways',
          'possibleUndergraduateCourses',
          'relatedAlternatives',
          'thingsToExplore',
        ],
      },
    },
  },
  required: ['guidanceNote', 'explanations'],
};

function sanitizeStringArray(arr, fallback = []) {
  if (!Array.isArray(arr)) return fallback;
  return arr
    .filter((item) => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim())
    .slice(0, 8);
}

/**
 * Validates and normalizes structured Gemini JSON output before persisting or returning it.
 */
export function validateExplanationsPayload(rawPayload, expectedMatches = []) {
  if (!rawPayload || typeof rawPayload !== 'object' || !Array.isArray(rawPayload.explanations)) {
    throw new Error('AI response did not match the expected structured format.');
  }

  const expectedSlugs = new Set(expectedMatches.map((m) => m.careerSlug));
  const validated = [];

  for (const item of rawPayload.explanations) {
    if (!item || typeof item !== 'object') continue;
    if (typeof item.careerSlug !== 'string' || typeof item.overview !== 'string' || typeof item.whyItMatches !== 'string') {
      continue;
    }
    if (expectedSlugs.size > 0 && !expectedSlugs.has(item.careerSlug)) {
      continue;
    }

    validated.push({
      careerSlug: item.careerSlug.trim(),
      careerTitle: typeof item.careerTitle === 'string' ? item.careerTitle.trim() : item.careerSlug.trim(),
      overview: item.overview.trim(),
      whyItMatches: item.whyItMatches.trim(),
      supportingPreferences: sanitizeStringArray(item.supportingPreferences),
      skillsRequired: sanitizeStringArray(item.skillsRequired),
      relevantSchoolSubjects: sanitizeStringArray(item.relevantSchoolSubjects),
      indianEducationPathways: sanitizeStringArray(item.indianEducationPathways),
      possibleUndergraduateCourses: sanitizeStringArray(item.possibleUndergraduateCourses),
      relatedAlternatives: sanitizeStringArray(item.relatedAlternatives),
      thingsToExplore: sanitizeStringArray(item.thingsToExplore),
    });
  }

  if (validated.length === 0) {
    throw new Error('AI response contained no valid career explanation entries.');
  }

  const guidanceNote =
    typeof rawPayload.guidanceNote === 'string' && rawPayload.guidanceNote.trim().length > 0
      ? rawPayload.guidanceNote.trim()
      : 'These insights reflect your expressed interests today—not fixed predictions. Explore multiple options and talk with your parents, teachers, or school counselor before making stream or college decisions.';

  return { guidanceNote, explanations: validated };
}

/**
 * Calls Google Gemini to generate student-friendly, structured explanations for the top 5 matched careers.
 */
export async function generateCareerExplanations({
  student,
  traitProfile,
  strongInterestAreas,
  matches,
  careersBySlug,
}) {
  if (!isGeminiConfigured()) {
    return {
      aiStatus: 'not_configured',
      aiStatusMessage:
        'Gemini AI is not configured on the server. Set GEMINI_API_KEY in backend/.env to enable AI-personalized career explanations.',
      explanations: [],
      guidanceNote: '',
    };
  }

  const client = getGeminiClient();

  const readableTraits = Object.entries(traitProfile || {})
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `- ${TRAIT_LABELS[k] || k}: ${v}/100`)
    .join('\n');

  const matchDetails = matches
    .map((m, idx) => {
      const career = careersBySlug.get(m.careerSlug);
      return [
        `${idx + 1}. Career: ${m.careerTitle} (slug: ${m.careerSlug}, category: ${m.category})`,
        `   Compatibility Alignment Score: ${m.compatibilityScore}/100`,
        `   Strong Matching Traits: ${(m.strongTraits || []).join(', ')}`,
        `   Supporting Assessment Signals: ${(m.supportingSignals || []).join(' | ') || 'Consistent pattern across assessment responses'}`,
        career ? `   Database Summary: ${career.shortDescription}` : '',
        career ? `   Reference Subjects: ${(career.relevantSubjects || []).join(', ')}` : '',
        career ? `   Reference Pathways: ${(career.educationPaths || []).join('; ')}` : '',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n\n');

  const prompt = `
You are an encouraging, responsible career guidance counselor helping an Indian school student in Class ${student?.classLevel || 10}.

STUDENT PROFILE (non-sensitive summary):
- Class Level: Class ${student?.classLevel || 10}
- Optional stated academic interests: ${(student?.interests || []).join(', ') || 'None specified'}
- Top Interest Areas from multi-question assessment: ${(strongInterestAreas || []).join(', ')}

NORMALIZED INTEREST & WORKING-STYLE SCORES (0-100):
${readableTraits}

TOP MATCHED CAREERS FROM RULE-BASED ENGINE:
${matchDetails}

STRICT INSTRUCTIONS:
1. Write in warm, simple, student-friendly language suitable for Classes 9-12 in India.
2. Explain WHY each career aligns with the student's expressed interests and assessment signals.
3. For each of the ${matches.length} careers above, return an entry matching its exact careerSlug.
4. Clearly distinguish general educational guidance from official admission rules. Do NOT invent specific college names, seat counts, cutoffs, exam dates, or admission guarantees; advise verifying official university/exam portals for current rules.
5. Never make absolute career decisions or claim guaranteed success. Mention related career alternatives and practical low-pressure things the student can explore right now.
6. In guidanceNote, encourage the student to discuss their options with parents, teachers, or a school counselor.
`.trim();

  try {
    const response = await client.models.generateContent({
      model: env.geminiModel,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: explanationResponseSchema,
        temperature: 0.45,
      },
    });

    const text = response?.text;
    if (!text) {
      throw new Error('Empty response received from Gemini.');
    }

    const parsed = JSON.parse(text);
    const validated = validateExplanationsPayload(parsed, matches);

    return {
      aiStatus: 'generated',
      aiStatusMessage: 'Personalized explanations generated with Google Gemini.',
      explanations: validated.explanations,
      guidanceNote: validated.guidanceNote,
    };
  } catch (error) {
    console.error('Gemini career explanation error:', error?.message || error);
    return {
      aiStatus: 'unavailable',
      aiStatusMessage:
        'AI explanation service is temporarily unavailable. Your rule-based career matches and roadmaps are ready below, and you can retry generating AI insights anytime.',
      explanations: [],
      guidanceNote: '',
    };
  }
}

/**
 * Answers student career questions using the platform's career catalog as grounded context.
 */
export async function chatWithCareerAssistant({
  student,
  message,
  history = [],
  careersCatalog = [],
  latestRecommendation = null,
}) {
  if (!isGeminiConfigured()) {
    return {
      available: false,
      status: 'not_configured',
      reply:
        'The AI Career Assistant requires a valid Google Gemini API key on the backend (GEMINI_API_KEY in backend/.env). Meanwhile, you can explore all 35+ career profiles and roadmaps in the Explore Careers section!',
    };
  }

  const client = getGeminiClient();

  // Select the most relevant careers from our database based on query keywords + top matches
  const queryWords = message
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2);

  const scoredCatalog = careersCatalog
    .map((career) => {
      const hay = `${career.title} ${career.category} ${career.shortDescription} ${(career.relevantSubjects || []).join(' ')} ${(career.interestTags || []).join(' ')}`.toLowerCase();
      let relevance = 0;
      for (const word of queryWords) {
        if (hay.includes(word)) relevance += 1;
      }
      return { career, relevance };
    })
    .sort((a, b) => b.relevance - a.relevance);

  const topRelevantCareers = scoredCatalog.slice(0, 10).map(({ career }) => ({
    title: career.title,
    category: career.category,
    summary: career.shortDescription,
    subjects: career.relevantSubjects,
    skills: career.skills,
    pathways: career.educationPaths,
  }));

  const studentMatchContext = latestRecommendation?.matches?.length
    ? `Student's latest assessment top matches: ${latestRecommendation.matches
        .map((m) => `${m.careerTitle} (${m.compatibilityScore}%)`)
        .join(', ')}.`
    : 'Student has not completed an assessment yet.';

  const sanitizedHistory = (Array.isArray(history) ? history : [])
    .slice(-8)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => `${m.role === 'user' ? 'Student' : 'Assistant'}: ${m.content.trim().slice(0, 600)}`)
    .join('\n');

  const systemInstruction = `
You are Compass AI, a friendly, objective Career Guidance Assistant for Indian school students (Classes 9-12).

CONTEXT FROM AI CAREER COMPASS DATABASE:
- Student Class: Class ${student?.classLevel || 10}
- Student Stated Interests: ${(student?.interests || []).join(', ') || 'Not specified'}
- ${studentMatchContext}
- Relevant Careers from our catalog:
${JSON.stringify(topRelevantCareers, null, 2)}

RULES YOU MUST FOLLOW:
1. Give conversational, clear, encouraging answers tailored to Indian school students (Classes 9-12).
2. Ground career comparisons, skills, and pathways in the provided career catalog whenever relevant, and encourage exploring multiple possibilities.
3. NEVER claim to know or predict the student's future, guarantee success, or make career decisions for them.
4. NEVER replace professional human career counseling; remind students to verify current official admission/exam requirements on official portals and discuss choices with parents, teachers, or counselors.
5. Keep responses structured, concise (around 150-260 words unless comparing several fields), and easy to scan using short paragraphs or bullet points.
`.trim();

  const fullPrompt = sanitizedHistory
    ? `Recent conversation:\n${sanitizedHistory}\n\nStudent's new question:\n${message}`
    : `Student's question:\n${message}`;

  try {
    const response = await client.models.generateContent({
      model: env.geminiModel,
      contents: fullPrompt,
      config: {
        systemInstruction,
        temperature: 0.55,
      },
    });

    const replyText = response?.text?.trim();
    if (!replyText) {
      throw new Error('Empty response from Gemini.');
    }

    return {
      available: true,
      status: 'generated',
      reply: replyText,
    };
  } catch (error) {
    console.error('Gemini chat error:', error?.message || error);
    return {
      available: false,
      status: 'unavailable',
      reply:
        'I could not reach the Gemini AI service right now. Please try again in a moment, or explore the Career Explorer for detailed career profiles and roadmaps.',
    };
  }
}
