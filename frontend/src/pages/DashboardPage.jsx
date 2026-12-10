import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  ClipboardCheck,
  Compass,
  Edit3,
  History,
  Sparkles,
  PlayCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSavedCareers } from '../hooks/useSavedCareers';
import CareerCard from '../components/CareerCard';
import { CardSkeleton, EmptyState } from '../components/UIPrimitives';
import { CATEGORY_STYLES, formatDate } from '../utils/constants';

export default function DashboardPage() {
  const { user } = useAuth();
  const { savedItems, savedIds, toggleSave } = useSavedCareers();

  const [profileData, setProfileData] = useState(null);
  const [latestRec, setLatestRec] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const [profRes, recRes, catRes] = await Promise.all([
          api.get('/students/profile'),
          api.get('/recommendations/latest'),
          api.get('/careers/categories'),
        ]);
        if (!active) return;
        setProfileData(profRes.data);
        setLatestRec(recRes.data.recommendation);
        setCategories(catRes.data.categories || []);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const summary = profileData?.summary || {};
  const status = summary.assessmentStatus || 'not_started';

  const statusMeta = {
    not_started: {
      label: 'Not Started',
      badge: 'bg-slate-100 text-slate-700 border-slate-200',
      icon: Compass,
      ctaLabel: 'Start Career Assessment',
      ctaTo: '/assessment',
      hint: 'Take our 28-question assessment to discover careers aligned with your interests.',
    },
    in_progress: {
      label: `In Progress (${summary.inProgressAnsweredCount || 0}/${summary.inProgressTotalQuestions || 28})`,
      badge: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: Clock,
      ctaLabel: 'Resume Career Assessment',
      ctaTo: '/assessment',
      hint: 'Your answers are saved—pick up right where you left off.',
    },
    completed: {
      label: 'Completed',
      badge: 'bg-teal-50 text-teal-800 border-teal-200',
      icon: CheckCircle2,
      ctaLabel: 'View My Results',
      ctaTo: latestRec?._id ? `/results/${latestRec._id}` : '/results',
      hint: 'Explore your personalized matches, AI insights, and class-aware roadmap.',
    },
  }[status];

  const StatusIcon = statusMeta.icon;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* A. Welcome & B/C Assessment Hero Card */}
      <section className="rounded-3xl bg-gradient-to-r from-brand-900 via-brand-800 to-purple-800 p-6 sm:p-8 text-white shadow-elevated">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100">
              <span>Class {user?.classLevel} Student Dashboard</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              Welcome back, {user?.name}!
            </h1>
            <p className="text-sm sm:text-base text-indigo-100 max-w-2xl">{statusMeta.hint}</p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
            <div className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white">
              <StatusIcon className="h-4 w-4 text-teal-300" />
              <span>Assessment Status: {statusMeta.label}</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                to={statusMeta.ctaTo}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-brand-900 shadow-sm hover:bg-indigo-50 transition"
              >
                <PlayCircle className="h-4 w-4" />
                <span>{statusMeta.ctaLabel}</span>
              </Link>
              {status === 'completed' && (
                <Link
                  to="/assessment?new=1"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition"
                >
                  Retake
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Quick Stats + G. Previous Assessment + H. Profile Card */}
      <section className="grid gap-5 md:grid-cols-3">
        {/* Previous Assessment Card */}
        <div className="card-surface p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Previous Assessment
              </span>
              <History className="h-4 w-4 text-brand-600" />
            </div>
            {summary.latestCompletedAt ? (
              <>
                <p className="font-display text-lg font-bold text-slate-900">
                  Completed on {formatDate(summary.latestCompletedAt)}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Total completed assessments: {summary.completedAssessmentsCount}
                </p>
              </>
            ) : (
              <>
                <p className="font-display text-lg font-bold text-slate-900">No results yet</p>
                <p className="mt-1 text-xs text-slate-600">
                  Complete your first assessment to save results in your history.
                </p>
              </>
            )}
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
            <Link to="/history" className="text-brand-700 hover:text-brand-900 inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" /> View Assessment History
            </Link>
            {latestRec && (
              <Link to={`/results/${latestRec._id}`} className="text-teal-700 hover:text-teal-900">
                Latest Report →
              </Link>
            )}
          </div>
        </div>

        {/* AI Career Assistant Quick Card */}
        <div className="card-surface p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                AI Career Assistant
              </span>
              <Sparkles className="h-4 w-4 text-purple-600" />
            </div>
            <p className="font-display text-lg font-bold text-slate-900">
              Have questions about streams or careers?
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Ask Compass AI to compare careers, explore Biology/Commerce options, or clarify skills.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <Link
              to="/assistant"
              className="text-xs font-semibold text-purple-700 hover:text-purple-900 inline-flex items-center gap-1"
            >
              <span>Open AI Career Assistant</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* H. Profile Summary Card */}
        <div className="card-surface p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                My Student Profile
              </span>
              <Link
                to="/profile"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-900"
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </Link>
            </div>
            <p className="font-display text-lg font-bold text-slate-900">
              {user?.name} • Class {user?.classLevel}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {user?.interests?.length > 0 ? (
                user.interests.slice(0, 4).map((int) => (
                  <span
                    key={int}
                    className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-medium text-brand-800"
                  >
                    {int}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">No academic interests added yet.</span>
              )}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <Link to="/profile" className="text-xs font-semibold text-slate-600 hover:text-brand-700">
              Update class & academic interests →
            </Link>
          </div>
        </div>
      </section>

      {/* D. Recommended Careers */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Recommended Careers For You
            </h2>
            <p className="text-sm text-slate-600">
              {latestRec
                ? 'Top matches based on your latest assessment interest profile.'
                : 'Complete the assessment to see personalized career matches here.'}
            </p>
          </div>
          {latestRec && (
            <Link
              to={`/results/${latestRec._id}`}
              className="text-sm font-semibold text-brand-700 hover:text-brand-900 inline-flex items-center gap-1"
            >
              <span>Full Report & Roadmap</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {loading ? (
          <CardSkeleton count={3} />
        ) : latestRec?.matches?.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {latestRec.matches.slice(0, 3).map((match) =>
              match.careerDetails ? (
                <CareerCard
                  key={match.careerSlug}
                  career={match.careerDetails}
                  compatibilityScore={match.compatibilityScore}
                  isSaved={savedIds.has(match.careerDetails._id)}
                  onToggleSave={toggleSave}
                />
              ) : null
            )}
          </div>
        ) : (
          <EmptyState
            icon={ClipboardCheck}
            title="Discover careers that match your curiosity"
            description="Answer 28 quick questions about what you enjoy learning and how you like to work. No right or wrong answers!"
            action={
              <Link to="/assessment" className="btn-primary">
                <span>Start Career Assessment</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
        )}
      </section>

      {/* E. Saved Careers */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">Saved Careers</h2>
            <p className="text-sm text-slate-600">Careers you have bookmarked to revisit later.</p>
          </div>
          <Link
            to="/saved-careers"
            className="text-sm font-semibold text-brand-700 hover:text-brand-900 inline-flex items-center gap-1"
          >
            <span>View All ({savedItems.length})</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {savedItems.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {savedItems.slice(0, 3).map((item) => (
              <CareerCard
                key={item.career._id}
                career={item.career}
                isSaved={true}
                onToggleSave={toggleSave}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Bookmark}
            title="No saved careers yet"
            description="Bookmark careers while browsing Explore Careers or reviewing your assessment results."
            action={
              <Link to="/careers" className="btn-secondary">
                Explore Careers
              </Link>
            }
          />
        )}
      </section>

      {/* F. Career Exploration Categories */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Explore by Career Category
          </h2>
          <p className="text-sm text-slate-600">
            Browse opportunities across Science, Medical, Commerce, Humanities, Creative, and more.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const style = CATEGORY_STYLES[cat.name] || CATEGORY_STYLES['Other Careers'];
            return (
              <Link
                key={cat.name}
                to={`/careers?category=${encodeURIComponent(cat.name)}`}
                className={`card-surface border-l-4 ${style.accent} p-4 flex items-center justify-between hover:shadow-elevated transition`}
              >
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">{cat.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{cat.count} career profiles</p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
