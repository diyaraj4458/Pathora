import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookOpen,
  Compass,
  GraduationCap,
  Info,
  Lightbulb,
  RefreshCw,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useSavedCareers } from '../hooks/useSavedCareers';
import CareerRoadmapTimeline from '../components/CareerRoadmapTimeline';
import CareerCard from '../components/CareerCard';
import { EmptyState } from '../components/UIPrimitives';
import { CATEGORY_STYLES, TRAIT_LABELS, formatDate } from '../utils/constants';

export default function ResultsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { savedIds, toggleSave } = useSavedCareers();

  const [recommendation, setRecommendation] = useState(null);
  const [selectedSlug, setSelectedSlug] = useState('');
  const [loading, setLoading] = useState(true);
  const [retryingAi, setRetryingAi] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function fetchRecommendation() {
      setLoading(true);
      setError('');
      try {
        const endpoint = id ? `/recommendations/${id}` : '/recommendations/latest';
        const { data } = await api.get(endpoint);
        if (!active) return;
        setRecommendation(data.recommendation);
        if (data.recommendation?.matches?.length > 0) {
          setSelectedSlug(data.recommendation.matches[0].careerSlug);
        }
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchRecommendation();
    return () => {
      active = false;
    };
  }, [id]);

  const handleRetryAi = async () => {
    if (!recommendation?._id) return;
    setRetryingAi(true);
    try {
      const { data } = await api.post('/ai/career-explanation', {
        recommendationId: recommendation._id,
      });
      // Re-fetch enriched recommendation
      const recRes = await api.get(`/recommendations/${recommendation._id}`);
      setRecommendation(recRes.data.recommendation);
      if (data.aiStatus === 'generated') {
        showToast('Gemini AI personalized explanations generated!', 'success');
      } else {
        showToast(data.aiStatusMessage || 'Gemini AI is currently unavailable.', 'info');
      }
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setRetryingAi(false);
    }
  };

  const radarData = useMemo(() => {
    if (!recommendation?.traitProfile) return [];
    return Object.entries(TRAIT_LABELS).map(([key, label]) => ({
      trait: label,
      score: recommendation.traitProfile[key] ?? 0,
    }));
  }, [recommendation]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 space-y-6 animate-pulse">
        <div className="h-36 bg-white rounded-3xl border border-slate-200" />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-80 bg-white rounded-3xl border border-slate-200" />
          <div className="h-80 bg-white rounded-3xl border border-slate-200" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900">Unable to load results</h1>
        <p className="text-sm text-slate-600">{error}</p>
        <Link to="/dashboard" className="btn-primary">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  if (!recommendation) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={Compass}
          title="No assessment results yet"
          description="Complete our 28-question interest assessment to unlock your top career matches, AI explanations, and personalized roadmap."
          action={
            <Link to="/assessment" className="btn-primary">
              Start Career Assessment
            </Link>
          }
        />
      </div>
    );
  }

  const activeMatch =
    recommendation.matches.find((m) => m.careerSlug === selectedSlug) || recommendation.matches[0];
  const aiExpl = (recommendation.aiExplanations || []).find(
    (e) => e.careerSlug === activeMatch?.careerSlug
  );
  const careerDetails = activeMatch?.careerDetails;
  const activeStyle =
    CATEGORY_STYLES[activeMatch?.category] || CATEGORY_STYLES['Other Careers'];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-brand-900 via-brand-800 to-purple-800 p-6 sm:p-8 text-white shadow-elevated">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
              Career Discovery Report • {formatDate(recommendation.createdAt)}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              Your Personalized Career Matches
            </h1>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-indigo-100">Strongest Interest Areas:</span>
              {recommendation.strongInterestAreas?.map((area) => (
                <span
                  key={area}
                  className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold text-white"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              to="/assessment?new=1"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition"
            >
              Retake Assessment
            </Link>
            <Link
              to="/assistant"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-brand-900 hover:bg-indigo-50 transition"
            >
              <Sparkles className="h-4 w-4 text-purple-600" />
              <span>Ask AI Assistant</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Important Guidance Notice */}
      <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 flex items-start gap-3 text-xs sm:text-sm text-teal-950">
        <Info className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Important to remember:</strong> Compatibility scores (0–100) show how closely a
          career aligns with your expressed preferences—<strong>not</strong> your probability of
          succeeding in that field. Use these matches to explore possibilities and discuss next steps
          with parents, teachers, or school counselors.
        </p>
      </div>

      {/* Gemini AI Status Banner if not generated */}
      {recommendation.aiStatus !== 'generated' && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 text-sm text-amber-900">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Gemini AI Explanations Not Available</p>
              <p className="text-xs text-amber-800 mt-0.5">
                {recommendation.aiStatusMessage ||
                  'Configure GEMINI_API_KEY in backend/.env to enable personalized Gemini explanations. Your rule-based matches and roadmaps below are fully ready!'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRetryAi}
            disabled={retryingAi}
            className="btn-secondary shrink-0 py-2 px-3.5 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${retryingAi ? 'animate-spin' : ''}`} />
            <span>{retryingAi ? 'Generating...' : 'Retry AI Insights'}</span>
          </button>
        </div>
      )}

      {/* Top 5 Matches + Interest Radar Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Top 5 List */}
        <div className="lg:col-span-7 card-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Top 5 Matching Careers
            </h2>
            <span className="text-xs text-slate-500">Click any career for full breakdown</span>
          </div>

          <div className="space-y-3">
            {recommendation.matches.map((match, idx) => {
              const isSelected = match.careerSlug === activeMatch?.careerSlug;
              return (
                <button
                  key={match.careerSlug}
                  type="button"
                  onClick={() => setSelectedSlug(match.careerSlug)}
                  className={`w-full text-left rounded-2xl border p-4 transition-all ${
                    isSelected
                      ? 'border-brand-600 bg-brand-50/70 ring-2 ring-brand-500/20'
                      : 'border-slate-200 bg-white hover:border-brand-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-700 text-xs font-bold text-white">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="font-display font-bold text-slate-900 truncate">
                          {match.careerTitle}
                        </p>
                        <p className="text-xs text-slate-500">{match.category}</p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-bold text-teal-800">
                      {match.compatibilityScore}% Alignment
                    </span>
                  </div>

                  {/* Alignment Bar */}
                  <div className="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-600 to-teal-500"
                      style={{ width: `${match.compatibilityScore}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Trait Radar Chart */}
        <div className="lg:col-span-5 card-surface p-6 flex flex-col">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Your Interest & Style Profile
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Normalized 0–100 profile across 10 dimensions from your responses
          </p>
          <div className="flex-1 min-h-[300px] mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="68%">
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="trait" tick={{ fontSize: 10, fill: '#475569' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
                <Radar
                  name="Interest Score"
                  dataKey="score"
                  stroke="#4338ca"
                  fill="#6366f1"
                  fillOpacity={0.3}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Selected Career Deep Dive (AI Explanation + Structured Profile + Roadmap) */}
      {activeMatch && (
        <section className="card-surface p-6 sm:p-8 space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold ${activeStyle.badge}`}
                >
                  {activeMatch.category}
                </span>
                <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-3 py-0.5 text-xs font-bold text-teal-800">
                  {activeMatch.compatibilityScore}% Preference Alignment
                </span>
                {aiExpl && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 border border-purple-200 px-3 py-0.5 text-xs font-semibold text-purple-800">
                    <Sparkles className="h-3 w-3" /> Gemini AI Explained
                  </span>
                )}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                {activeMatch.careerTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
                {aiExpl?.overview || careerDetails?.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              {careerDetails && (
                <button
                  type="button"
                  onClick={() => toggleSave(careerDetails)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                    savedIds.has(careerDetails._id)
                      ? 'border-brand-300 bg-brand-50 text-brand-800'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Bookmark
                    className={`h-4 w-4 ${savedIds.has(careerDetails._id) ? 'fill-current' : ''}`}
                  />
                  <span>{savedIds.has(careerDetails._id) ? 'Saved' : 'Bookmark'}</span>
                </button>
              )}
              <Link to={`/careers/${activeMatch.careerSlug}`} className="btn-secondary py-2 px-4">
                <span>Full Career Page</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Why This May Suit You */}
          <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200/80 p-5 space-y-3">
            <div className="flex items-center gap-2 font-display font-bold text-brand-900">
              <Sparkles className="h-5 w-5 text-purple-600" />
              <h3>Why This Career Matches Your Interests</h3>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {aiExpl?.whyItMatches ||
                `Your responses showed strong alignment in ${(activeMatch.strongTraits || []).join(
                  ', '
                )}, which are key preferences in ${activeMatch.careerTitle}.`}
            </p>

            {(aiExpl?.supportingPreferences?.length > 0 ||
              activeMatch.supportingSignals?.length > 0) && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Supporting Signals From Your Answers
                </p>
                <div className="flex flex-wrap gap-2">
                  {(aiExpl?.supportingPreferences?.length > 0
                    ? aiExpl.supportingPreferences
                    : activeMatch.supportingSignals
                  ).map((sig, i) => (
                    <span
                      key={i}
                      className="rounded-xl bg-white border border-indigo-200 px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      {sig}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Skills, Subjects, Pathways, Things to Explore */}
          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/80 p-5 space-y-4">
              <div>
                <div className="flex items-center gap-2 font-display font-bold text-slate-900 mb-2">
                  <Wrench className="h-4 w-4 text-teal-600" />
                  <h4>Skills to Build</h4>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(aiExpl?.skillsRequired || careerDetails?.skills || []).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-teal-50 border border-teal-200 px-2.5 py-1 text-xs font-medium text-teal-900"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 font-display font-bold text-slate-900 mb-2">
                  <BookOpen className="h-4 w-4 text-purple-600" />
                  <h4>Relevant School Subjects</h4>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(aiExpl?.relevantSchoolSubjects || careerDetails?.relevantSubjects || []).map(
                    (subj) => (
                      <span
                        key={subj}
                        className="rounded-lg bg-purple-50 border border-purple-200 px-2.5 py-1 text-xs font-medium text-purple-900"
                      >
                        {subj}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 p-5 space-y-4">
              <div>
                <div className="flex items-center gap-2 font-display font-bold text-slate-900 mb-2">
                  <GraduationCap className="h-4 w-4 text-brand-700" />
                  <h4>Possible Educational Pathways & Courses</h4>
                </div>
                <ul className="space-y-1.5 text-sm text-slate-700">
                  {(
                    aiExpl?.indianEducationPathways ||
                    careerDetails?.educationPaths ||
                    []
                  ).map((p, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-brand-600 shrink-0" />
                      <span>{p}</span>
                    </li>
                  ))}
                  {aiExpl?.possibleUndergraduateCourses?.map((c, idx) => (
                    <li key={`ug-${idx}`} className="flex items-start gap-2 text-slate-600">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-teal-500 shrink-0" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Things to explore + Alternatives */}
          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/80 p-5 space-y-2.5">
              <div className="flex items-center gap-2 font-display font-bold text-slate-900">
                <Lightbulb className="h-4 w-4 text-amber-500" />
                <h4>Things to Explore Before Deciding</h4>
              </div>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {(aiExpl?.thingsToExplore || careerDetails?.furtherExploration || []).map(
                  (tip, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                      <span>{tip}</span>
                    </li>
                  )
                )}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200/80 p-5 space-y-2.5">
              <div className="flex items-center gap-2 font-display font-bold text-slate-900">
                <Compass className="h-4 w-4 text-brand-600" />
                <h4>Related Career Alternatives</h4>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {(aiExpl?.relatedAlternatives || careerDetails?.relatedCareers || []).map((alt) => (
                  <span
                    key={alt}
                    className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    {alt}
                  </span>
                ))}
              </div>
              {recommendation.aiGuidanceNote && (
                <p className="pt-2 text-xs text-slate-500 leading-relaxed">
                  {recommendation.aiGuidanceNote}
                </p>
              )}
            </div>
          </div>

          {/* Personalized Class-Aware Roadmap */}
          {careerDetails?.roadmap && (
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Personalized Roadmap (Tailored for Class {user?.classLevel || 10})
                </h3>
                <p className="text-sm text-slate-600">
                  Practical milestones from school foundations through higher education.
                </p>
              </div>
              <CareerRoadmapTimeline
                roadmap={careerDetails.roadmap}
                classLevel={user?.classLevel || 10}
              />
            </div>
          )}
        </section>
      )}

      {/* Additional Careers to Explore */}
      {recommendation.additionalCareers?.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Additional Careers Worth Exploring
            </h2>
            <p className="text-sm text-slate-600">
              Broaden your perspective with adjacent fields across other categories.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recommendation.additionalCareers.map((extra) =>
              extra.careerDetails ? (
                <CareerCard
                  key={extra.careerSlug}
                  career={extra.careerDetails}
                  compatibilityScore={extra.compatibilityScore}
                  isSaved={savedIds.has(extra.careerDetails._id)}
                  onToggleSave={toggleSave}
                />
              ) : null
            )}
          </div>
        </section>
      )}
    </div>
  );
}
