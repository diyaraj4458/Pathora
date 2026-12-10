import { Link } from 'react-router-dom';
import { Bookmark, Compass } from 'lucide-react';
import { useSavedCareers } from '../hooks/useSavedCareers';
import CareerCard from '../components/CareerCard';
import { CardSkeleton, EmptyState } from '../components/UIPrimitives';

export default function SavedCareersPage() {
  const { savedItems, savedIds, loading, toggleSave } = useSavedCareers();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Bookmarks</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">Saved Careers</h1>
          <p className="mt-1 text-sm text-slate-600">
            Revisit careers you found interesting and compare their roadmaps.
          </p>
        </div>
        <Link to="/careers" className="btn-secondary self-start">
          <Compass className="h-4 w-4" />
          <span>Explore More Careers</span>
        </Link>
      </div>

      {loading ? (
        <CardSkeleton count={3} />
      ) : savedItems.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {savedItems.map((item) => (
            <CareerCard
              key={item.career._id}
              career={item.career}
              isSaved={savedIds.has(item.career._id)}
              onToggleSave={toggleSave}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Bookmark}
          title="You have not saved any careers yet"
          description="Click the bookmark icon on any career card or profile page to keep it in your personal shortlist."
          action={
            <Link to="/careers" className="btn-primary">
              Browse Career Library
            </Link>
          }
        />
      )}
    </div>
  );
}
