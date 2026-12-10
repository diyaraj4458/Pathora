import { Link } from 'react-router-dom';
import { Compass, Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-700 to-purple-600 text-white">
                <Compass className="h-4 w-4" />
              </div>
              <span className="font-display text-base font-bold text-slate-900">
                AI Career Compass
              </span>
            </div>
            <p className="text-sm text-slate-600 max-w-md leading-relaxed">
              Discover Your Interests. Explore Your Future. Built to help Indian school students in
              Classes 9–12 explore diverse career possibilities with clarity and confidence.
            </p>
            <div className="inline-flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-xs text-slate-600 max-w-lg">
              <Shield className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
              <span>
                <strong>Guidance Disclaimer:</strong> Compatibility scores reflect interest alignment
                from your responses—not guaranteed career success or official admission advice. Always
                verify official entrance criteria and discuss choices with parents, teachers, or
                counselors.
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Platform
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/careers" className="hover:text-brand-700 transition">
                  Explore Careers
                </Link>
              </li>
              <li>
                <Link to="/assessment" className="hover:text-brand-700 transition">
                  Career Assessment
                </Link>
              </li>
              <li>
                <Link to="/assistant" className="hover:text-brand-700 transition">
                  AI Career Assistant
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-brand-700 transition">
                  Create Student Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Categories
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/careers?category=Science%20%26%20Technology" className="hover:text-brand-700">
                  Science & Technology
                </Link>
              </li>
              <li>
                <Link to="/careers?category=Medical%20%26%20Life%20Sciences" className="hover:text-brand-700">
                  Medical & Life Sciences
                </Link>
              </li>
              <li>
                <Link to="/careers?category=Commerce%20%26%20Finance" className="hover:text-brand-700">
                  Commerce & Finance
                </Link>
              </li>
              <li>
                <Link to="/careers?category=Arts%20%26%20Humanities" className="hover:text-brand-700">
                  Arts & Humanities
                </Link>
              </li>
              <li>
                <Link to="/careers?category=Creative%20%26%20Media" className="hover:text-brand-700">
                  Creative & Media
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} AI Career Compass. Privacy-conscious student guidance.</p>
          <p>Designed for Classes 9, 10, 11 & 12 across India.</p>
        </div>
      </div>
    </footer>
  );
}
