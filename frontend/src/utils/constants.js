export const CAREER_CATEGORIES = [
  'Science & Technology',
  'Medical & Life Sciences',
  'Commerce & Finance',
  'Arts & Humanities',
  'Creative & Media',
  'Other Careers',
];

export const CATEGORY_STYLES = {
  'Science & Technology': {
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    iconBg: 'bg-indigo-100 text-indigo-700',
    accent: 'border-l-indigo-500',
  },
  'Medical & Life Sciences': {
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
    iconBg: 'bg-teal-100 text-teal-700',
    accent: 'border-l-teal-500',
  },
  'Commerce & Finance': {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    iconBg: 'bg-amber-100 text-amber-700',
    accent: 'border-l-amber-500',
  },
  'Arts & Humanities': {
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    iconBg: 'bg-purple-100 text-purple-700',
    accent: 'border-l-purple-500',
  },
  'Creative & Media': {
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    iconBg: 'bg-rose-100 text-rose-700',
    accent: 'border-l-rose-500',
  },
  'Other Careers': {
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    iconBg: 'bg-slate-200 text-slate-700',
    accent: 'border-l-slate-500',
  },
};

export const TRAIT_LABELS = {
  analytical: 'Analytical & Logic',
  scientific: 'Scientific Curiosity',
  creative: 'Creativity & Design',
  technical: 'Tech & Systems',
  social: 'Helping People',
  communication: 'Communication',
  business: 'Business & Finance',
  practical: 'Hands-On Building',
  research: 'Deep Research',
  leadership: 'Leadership',
};

export const ACADEMIC_INTEREST_OPTIONS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science',
  'Economics',
  'Accountancy',
  'Business Studies',
  'History',
  'Political Science',
  'Psychology',
  'Literature & Writing',
  'Fine Arts & Design',
  'Physical Education & Sports',
];

export const CLASS_LEVELS = [
  { value: 9, label: 'Class 9' },
  { value: 10, label: 'Class 10' },
  { value: 11, label: 'Class 11' },
  { value: 12, label: 'Class 12' },
];

export function formatDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
