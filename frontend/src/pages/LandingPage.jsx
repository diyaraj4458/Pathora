import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Sparkles,
  Layers,
  Target,
  ShieldCheck,
  BookOpen,
  ChevronDown,
  Cpu,
  Stethoscope,
  TrendingUp,
  Scale,
  Palette,
  Award,
} from 'lucide-react';
import HeroIllustration from '../components/HeroIllustration';
import { useAuth } from '../context/AuthContext';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Share Your Interests & Style',
    description:
      'Complete a thoughtful 28-question assessment covering subjects, creative outlets, hands-on habits, and working styles—save and resume anytime.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Structured Trait Matching',
    description:
      'Our multi-factor matching engine analyzes patterns across all your answers—never judging by just one subject—to surface top-aligned careers.',
    icon: Target,
  },
  {
    step: '03',
    title: 'AI Explanations & Class Roadmap',
    description:
      'Google Gemini translates your matches into clear explanations, Indian education pathways, and a step-by-step roadmap tailored to Class 9–12.',
    icon: Sparkles,
  },
];

const BENEFITS = [
  {
    title: 'Explore Beyond Traditional Boxes',
    description:
      'Liking Science does not force you into only Engineering or Medicine—discover Biotechnology, Data Science, Psychology, Architecture, and Research too.',
    icon: Layers,
  },
  {
    title: 'Built Specifically for Classes 9–12',
    description:
      'Every roadmap adapts to where you are right now—from building foundations in Class 9–10 to choosing streams and degrees in Class 11–12.',
    icon: BookOpen,
  },
  {
    title: 'Privacy-Conscious & Student-Safe',
    description:
      'We collect minimal information, never share your assessment answers with peers, and avoid exaggerated predictions or admission guarantees.',
    icon: ShieldCheck,
  },
];

const CATEGORY_PREVIEWS = [
  {
    name: 'Science & Technology',
    examples: 'Computer Science, Data Science, Biotechnology, Robotics',
    icon: Cpu,
    color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  {
    name: 'Medical & Life Sciences',
    examples: 'Medicine, Pharmacy, Microbiology, Scientific Research',
    icon: Stethoscope,
    color: 'bg-teal-50 text-teal-700 border-teal-200',
  },
  {
    name: 'Commerce & Finance',
    examples: 'Chartered Accountancy, Economics, Finance, Business Management',
    icon: TrendingUp,
    color: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    name: 'Arts & Humanities',
    examples: 'Law, Journalism, Psychology, Political Science, Teaching',
    icon: Scale,
    color: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  {
    name: 'Creative & Media',
    examples: 'UI/UX Design, Graphic Design, Animation, Architecture, Film',
    icon: Palette,
    color: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  {
    name: 'Other Careers',
    examples: 'Entrepreneurship, Defence, Agriculture, Hospitality, Sports',
    icon: Award,
    color: 'bg-slate-100 text-slate-700 border-slate-200',
  },
];

const FAQS = [
  {
    q: 'Does the compatibility score predict whether I will succeed in a career?',
    a: 'No. Compatibility scores reflect how closely a career aligns with the interests and working styles you expressed in the assessment—not a prediction of future success or aptitude. Think of it as a starting map for exploration.',
  },
  {
    q: 'Do I have to know my Class 11–12 stream before taking the assessment?',
    a: 'Not at all! Students in Classes 9 and 10 can use the assessment before choosing streams, and Classes 11–12 students can discover both stream-aligned and cross-disciplinary options.',
  },
  {
    q: 'How does AI Career Compass use Google Gemini?',
    a: 'First, our transparent rule-based matching engine calculates your top 5 career matches across 10 interest dimensions. Then, Google Gemini writes clear, student-friendly explanations of why those paths match you, key skills, and Indian educational pathways—without inventing college cutoffs or admission promises.',
  },
  {
    q: 'Can I pause the assessment and finish it later?',
    a: 'Yes! Your answers are saved automatically as you progress, and you can resume right where you left off from your dashboard.',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/70 via-surface to-surface pt-12 pb-16 sm:pt-16 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-brand-800 shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-purple-600" />
                <span>Built for Indian School Students • Classes 9–12</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                Your Future Starts With Discovering Yourself.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Explore your interests, discover career possibilities and take your first step
                towards a future that matches who you are.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to={isAuthenticated ? '/assessment' : '/register'}
                  className="btn-primary px-6 py-3 text-base"
                >
                  <span>Discover My Career</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/careers" className="btn-secondary px-6 py-3 text-base">
                  Explore Careers
                </Link>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                <span>• 35+ Detailed Career Profiles</span>
                <span>• 28-Question Interest Assessment</span>
                <span>• Class-Aware Roadmaps</span>
              </div>
            </div>

            <HeroIllustration />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 bg-white border-y border-slate-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700">How It Works</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Three calm, structured steps to clarity
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              No rushing into one fixed career. Understand your strengths first, then explore options
              that genuinely match your curiosity.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="card-surface p-6 relative">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-display text-2xl font-extrabold text-slate-200">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Career Category Previews */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Career Categories
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Explore 6 major domains across 35+ careers
              </h2>
            </div>
            <Link
              to="/careers"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-900"
            >
              <span>Browse all careers</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_PREVIEWS.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.name}
                  to={`/careers?category=${encodeURIComponent(cat.name)}`}
                  className="card-surface p-5 transition-all hover:-translate-y-0.5 hover:shadow-elevated group"
                >
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${cat.color} mb-3`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-brand-700 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600">{cat.examples}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits & AI Explanation Section */}
      <section id="about" className="py-16 bg-white border-y border-slate-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid gap-8 lg:grid-cols-3">
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="rounded-2xl bg-surface p-6 border border-slate-200/70">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900">{b.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{b.description}</p>
                </div>
              );
            })}
          </div>

          <div className="rounded-3xl bg-gradient-to-r from-brand-900 via-brand-800 to-purple-800 p-8 sm:p-10 text-white shadow-elevated">
            <div className="grid gap-8 lg:grid-cols-5 items-center">
              <div className="lg:col-span-3 space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Transparent Rule-Based Scoring + Google Gemini AI</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold">
                  How AI powers your career recommendations
                </h2>
                <p className="text-sm sm:text-base text-indigo-100 leading-relaxed">
                  Unlike black-box quizzes, AI Career Compass first calculates transparent
                  compatibility scores using a multi-trait matching engine across your 28
                  assessment answers. Google Gemini then turns those matches into student-friendly
                  explanations, required skills, Indian educational pathways, and related
                  alternatives—always encouraging you to verify official requirements and talk with
                  parents, teachers, and counselors.
                </p>
              </div>
              <div className="lg:col-span-2 flex flex-col sm:flex-row lg:flex-col gap-3 justify-end">
                <Link
                  to={isAuthenticated ? '/assessment' : '/register'}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-900 shadow-sm hover:bg-indigo-50 transition"
                >
                  <span>Start Your Discovery</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/careers"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 transition"
                >
                  <span>Browse Career Library</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700">FAQ</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Common questions from students & parents
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="card-surface overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="font-semibold text-sm sm:text-base text-slate-900">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
