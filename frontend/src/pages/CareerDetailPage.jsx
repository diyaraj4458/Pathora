import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Briefcase,
  Compass,
  GraduationCap,
  Lightbulb,
  Sparkles,
  Wrench,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSavedCareers } from '../hooks/useSavedCareers';
import CareerRoadmapTimeline from '../components/CareerRoadmapTimeline';
import { CATEGORY_STYLES } from '../utils/constants';

export default function CareerDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { savedIds, toggleSave } = useSavedCareers();

  const [career, setCareer] = useState(null);
  const [relatedProfiles, setRelatedProfiles] = useState([]);
  const [selectedClass, setSelectedClass] = useState(user?.classLevel || 10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.classLevel) {
      setSelectedClass(user.classLevel);
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    async function loadCareer() {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/careers/${slug}`);
        if (!active) return;
        setCareer(data.career);
        setRelatedProfiles(data.relatedProfiles || []);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadCareer();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-pulse">
        <div className="h-6 w-32 bg-slate-200 rounded" />
        <div className="h-44 bg-white rounded-3xl border border-slate-200" />
        <div className="h-64 bg-white rounded-3xl border border-slate-200" />
      </div>
    );
  }

  if (error || !career) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900">Career not found</h1>
        <p className="text-sm text-slate-600">{error || 'This career profile could not be loaded.'}</p>
        <Link to="/careers" className="btn-primary">
          Back to Explore Careers
        </Link>
      </div>
    );
  }

  const style = CATEGORY_STYLES[career.category] || CATEGORY_STYLES['Other Careers'];
  const isSaved = savedIds.has(career._id);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Link
        to="/careers"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Explore Careers</span>
      </Link>

      {/* Header Card */}
      <div className="card-surface p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold ${style.badge}`}
            >
              {career.category}
            </span>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900">
              {career.title}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-3xl">
              {career.description}
            </p>
          </div>

          <button
            type="button"
            onClick={() => toggleSave(career)}
            className={`shrink-0 inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              isSaved
                ? 'border-brand-300 bg-brand-50 text-brand-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            <span>{isSaved ? 'Bookmarked' : 'Save Career'}</span>
          </button>
        </div>

        {career.interestTags?.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {career.interestTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Main Details Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card-surface p-6 space-y-3">
          <div className="flex items-center gap-2 text-brand-800 font-display font-bold text-lg">
            <Briefcase className="h-5 w-5" />
            <h2>What Professionals Actually Do</h2>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {career.whatProfessionalsDo?.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-brand-600 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card-surface p-6 space-y-5">
          <div>
            <div className="flex items-center gap-2 text-teal-800 font-display font-bold text-lg mb-2.5">
              <Wrench className="h-5 w-5" />
              <h2>Important Skills</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {career.skills?.map((skill) => (
                <span
                  key={skill}
                  className="rounded-xl bg-teal-50 border border-teal-200/80 px-3 py-1 text-xs font-semibold text-teal-900"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 text-purple-800 font-display font-bold text-lg mb-2.5">
              <BookOpen className="h-5 w-5" />
              <h2>Relevant School Subjects</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {career.relevantSubjects?.map((subj) => (
                <span
                  key={subj}
                  className="rounded-xl bg-purple-50 border border-purple-200/80 px-3 py-1 text-xs font-semibold text-purple-900"
                >
                  {subj}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="card-surface p-6 space-y-3">
          <div className="flex items-center gap-2 text-brand-800 font-display font-bold text-lg">
            <GraduationCap className="h-5 w-5" />
            <h2>Possible Education Pathways</h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-700">
            {career.educationPaths?.map((path, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-purple-600 shrink-0" />
                <span>{path}</span>
              </li>
            ))}
          </ul>
          <p className="pt-2 text-xs text-slate-500">
            Note: Always verify current subject eligibility and admission criteria on official
            university and examination portals.
          </p>
        </div>

        <div className="card-surface p-6 space-y-3">
          <div className="flex items-center gap-2 text-amber-800 font-display font-bold text-lg">
            <Lightbulb className="h-5 w-5" />
            <h2>Ways to Explore Right Now</h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-700">
            {career.furtherExploration?.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Class-Aware Personalized Roadmap */}
      <section className="card-surface p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-brand-700 text-xs font-bold uppercase tracking-wider">
              <Compass className="h-4 w-4" />
              <span>Career Roadmap</span>
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">
              Step-by-Step Pathway for {career.title}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Preview for:</span>
            {[9, 10, 11, 12].map((cl) => (
              <button
                key={cl}
                type="button"
                onClick={() => setSelectedClass(cl)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  Number(selectedClass) === cl
                    ? 'bg-brand-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Cl. {cl}
              </button>
            ))}
          </div>
        </div>

        <CareerRoadmapTimeline roadmap={career.roadmap} classLevel={selectedClass} />
      </section>

      {/* Related Careers */}
      {(relatedProfiles.length > 0 || career.relatedCareers?.length > 0) && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-slate-900">Related Careers to Explore</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {relatedProfiles.length > 0
              ? relatedProfiles.map((rel) => (
                  <Link
                    key={rel.slug}
                    to={`/careers/${rel.slug}`}
                    className="card-surface p-4 hover:shadow-elevated transition"
                  >
                    <p className="text-xs font-semibold text-brand-700">{rel.category}</p>
                    <h3 className="mt-1 font-display font-bold text-slate-900">{rel.title}</h3>
                    <p className="mt-1 text-xs text-slate-600 line-clamp-2">{rel.shortDescription}</p>
                  </Link>
                ))
              : career.relatedCareers.map((title) => (
                  <div key={title} className="card-surface p-4">
                    <h3 className="font-display font-bold text-slate-900">{title}</h3>
                  </div>
                ))}
          </div>
        </section>
      )}

      {/* Ask AI Assistant CTA */}
      <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Sparkles className="h-6 w-6 text-purple-600 shrink-0" />
          <div>
            <p className="font-display font-bold text-slate-900">
              Curious how {career.title} compares with another field?
            </p>
            <p className="text-xs text-slate-600">
              Ask our AI Career Assistant for clear, student-friendly comparisons.
            </p>
          </div>
        </div>
        <Link
          to={`/assistant?q=${encodeURIComponent(`Tell me more about ${career.title} and what skills or subjects help in school.`)}`}
          className="btn-primary shrink-0"
        >
          Ask AI Assistant
        </Link>
      </div>
    </div>
  );
}
