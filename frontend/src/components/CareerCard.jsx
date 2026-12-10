import { Link } from 'react-router-dom';
import { Bookmark, ArrowRight } from 'lucide-react';
import { CATEGORY_STYLES } from '../utils/constants';

export default function CareerCard({
  career,
  isSaved = false,
  onToggleSave,
  compatibilityScore = null,
}) {
  const style = CATEGORY_STYLES[career.category] || CATEGORY_STYLES['Other Careers'];

  return (
    <div className="card-surface flex flex-col justify-between p-5 transition-all hover:-translate-y-0.5 hover:shadow-elevated">
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
          >
            {career.category}
          </span>
          <div className="flex items-center gap-2">
            {compatibilityScore !== null && (
              <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-xs font-bold text-teal-800">
                {compatibilityScore}% align
              </span>
            )}
            {onToggleSave && (
              <button
                type="button"
                onClick={() => onToggleSave(career)}
                className={`rounded-lg p-1.5 transition ${
                  isSaved
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                }`}
                title={isSaved ? 'Remove bookmark' : 'Bookmark career'}
                aria-label={isSaved ? `Remove ${career.title} bookmark` : `Bookmark ${career.title}`}
              >
                <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>
        </div>

        <Link to={`/careers/${career.slug}`} className="group block">
          <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-brand-700 transition-colors">
            {career.title}
          </h3>
        </Link>

        <p className="mt-2 text-sm text-slate-600 line-clamp-3 leading-relaxed">
          {career.shortDescription}
        </p>

        {career.relevantSubjects?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {career.relevantSubjects.slice(0, 3).map((subj) => (
              <span
                key={subj}
                className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
              >
                {subj}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
        <Link
          to={`/careers/${career.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-900 transition"
        >
          <span>Explore Profile & Roadmap</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
