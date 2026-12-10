import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, CheckCircle2, Clock, History, PlusCircle } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { EmptyState } from '../components/UIPrimitives';
import { formatDate } from '../utils/constants';

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadHistory() {
      setLoading(true);
      try {
        const { data } = await api.get('/assessment/history');
        if (active) setHistory(data.history || []);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHistory();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Your Progress</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">
            Assessment History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review previous assessments or resume an assessment you saved earlier.
          </p>
        </div>
        <Link to="/assessment?new=1" className="btn-primary self-start">
          <PlusCircle className="h-4 w-4" />
          <span>Start New Assessment</span>
        </Link>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2].map((n) => (
            <div key={n} className="h-32 bg-white rounded-2xl border border-slate-200" />
          ))}
        </div>
      ) : history.length > 0 ? (
        <div className="space-y-4">
          {history.map((item) => {
            const isCompleted = item.status === 'completed';
            return (
              <div
                key={item._id}
                className="card-surface p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold ${
                        isCompleted
                          ? 'bg-teal-50 border-teal-200 text-teal-800'
                          : 'bg-amber-50 border-amber-200 text-amber-800'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      <span>{isCompleted ? 'Completed' : 'In Progress'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      {isCompleted
                        ? `Completed ${formatDate(item.completedAt)}`
                        : `Started ${formatDate(item.startedAt)}`}
                    </span>
                    <span className="text-xs text-slate-500">
                      • {item.answeredCount}/{item.totalQuestions || 28} answered
                    </span>
                  </div>

                  {isCompleted && item.topMatches?.length > 0 ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {item.topMatches.map((m) => (
                        <span
                          key={m.careerSlug}
                          className="rounded-xl bg-brand-50 border border-brand-200/80 px-3 py-1 text-xs font-semibold text-brand-900"
                        >
                          {m.careerTitle} ({m.compatibilityScore}%)
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-600">
                      Resume this saved session to receive your career recommendations.
                    </p>
                  )}
                </div>

                <div className="shrink-0">
                  {isCompleted && item.recommendationId ? (
                    <Link to={`/results/${item.recommendationId}`} className="btn-secondary">
                      <span>View Results</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <Link to="/assessment" className="btn-primary">
                      <span>Resume Assessment</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={History}
          title="No assessment history yet"
          description="Take your first 28-question assessment to discover your top aligned careers."
          action={
            <Link to="/assessment" className="btn-primary">
              Start Assessment
            </Link>
          }
        />
      )}
    </div>
  );
}
