import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, Search, X } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useSavedCareers } from '../hooks/useSavedCareers';
import CareerCard from '../components/CareerCard';
import { CardSkeleton, EmptyState } from '../components/UIPrimitives';
import { CAREER_CATEGORIES } from '../utils/constants';

export default function ExploreCareersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const initialSearch = searchParams.get('search') || '';

  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { savedIds, toggleSave } = useSavedCareers();

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'All';
    setCategory(paramCat);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (category !== 'All') params.category = category;
        if (search.trim()) params.search = search.trim();
        const { data } = await api.get('/careers', { params });
        if (active) setCareers(data.careers || []);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [category, search]);

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') {
      next.delete('category');
    } else {
      next.set('category', cat);
    }
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
            Career Library
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">
            Explore Career Possibilities
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
            Browse 35+ detailed career profiles across Science, Medical, Commerce, Humanities,
            Creative Media, and emerging fields.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search career, skill, or subject..."
            className="input-field pl-10 pr-9"
            aria-label="Search careers"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {['All', ...CAREER_CATEGORIES].map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold border transition ${
                active
                  ? 'bg-brand-700 text-white border-brand-700 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-brand-300 hover:text-brand-800'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <CardSkeleton count={6} />
      ) : careers.length > 0 ? (
        <>
          <p className="text-xs font-medium text-slate-500">
            Showing {careers.length} career {careers.length === 1 ? 'profile' : 'profiles'}
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {careers.map((career) => (
              <CareerCard
                key={career._id}
                career={career}
                isSaved={savedIds.has(career._id)}
                onToggleSave={toggleSave}
              />
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          icon={Compass}
          title="No matching careers found"
          description="Try clearing your search term or switching to All categories."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                handleCategoryChange('All');
              }}
              className="btn-secondary"
            >
              Reset Filters
            </button>
          }
        />
      )}
    </div>
  );
}
