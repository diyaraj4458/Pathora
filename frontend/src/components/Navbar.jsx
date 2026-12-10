import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  Menu,
  X,
  LayoutDashboard,
  ClipboardCheck,
  Sparkles,
  Bookmark,
  History,
  ShieldCheck,
  LogOut,
  UserCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const scrollToSection = (sectionId) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-brand-50 text-brand-800 font-semibold'
        : 'text-slate-600 hover:text-brand-800 hover:bg-slate-100/70'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link
            to={isAuthenticated ? '/dashboard' : '/'}
            className="flex items-center gap-2.5 shrink-0"
            onClick={() => setMobileOpen(false)}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-700 to-purple-600 text-white shadow-sm">
              <Compass className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block font-display text-base font-bold text-slate-900">
                AI Career Compass
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-slate-500">
                Classes 9–12 Discovery Platform
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {!isAuthenticated ? (
              <>
                <NavLink to="/" end className={navLinkClass}>
                  Home
                </NavLink>
                <NavLink to="/careers" className={navLinkClass}>
                  Explore Careers
                </NavLink>
                <button
                  type="button"
                  onClick={() => scrollToSection('how-it-works')}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-brand-800 hover:bg-slate-100/70 transition-colors"
                >
                  How It Works
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('about')}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-brand-800 hover:bg-slate-100/70 transition-colors"
                >
                  About
                </button>
              </>
            ) : (
              <>
                <NavLink to="/dashboard" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </span>
                </NavLink>
                <NavLink to="/assessment" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <ClipboardCheck className="h-4 w-4" /> Assessment
                  </span>
                </NavLink>
                <NavLink to="/careers" className={navLinkClass}>
                  Explore Careers
                </NavLink>
                <NavLink to="/assistant" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-purple-600" /> AI Assistant
                  </span>
                </NavLink>
                <NavLink to="/saved-careers" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <Bookmark className="h-4 w-4" /> Saved
                  </span>
                </NavLink>
                <NavLink to="/history" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <History className="h-4 w-4" /> History
                  </span>
                </NavLink>
                {isAdmin && (
                  <NavLink to="/admin" className={navLinkClass}>
                    <span className="inline-flex items-center gap-1.5 text-purple-700">
                      <ShieldCheck className="h-4 w-4" /> Admin
                    </span>
                  </NavLink>
                )}
              </>
            )}
          </nav>

          {/* Right Auth Actions */}
          <div className="hidden lg:flex items-center gap-2.5">
            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
                >
                  Login
                </Link>
                <Link to="/register" className="btn-primary py-2 px-4">
                  Get Started
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/profile"
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-brand-200 hover:bg-brand-50/50 transition"
                >
                  <UserCircle2 className="h-4 w-4 text-brand-700" />
                  <span className="max-w-[130px] truncate">{user?.name}</span>
                  <span className="rounded-md bg-brand-100 px-1.5 py-0.5 text-[11px] font-semibold text-brand-800">
                    Cl. {user?.classLevel}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition"
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="lg:hidden inline-flex items-center justify-center rounded-xl p-2 text-slate-600 hover:bg-slate-100"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          {!isAuthenticated ? (
            <>
              <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <div className="py-1">Home</div>
              </NavLink>
              <NavLink to="/careers" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <div className="py-1">Explore Careers</div>
              </NavLink>
              <button
                type="button"
                onClick={() => scrollToSection('how-it-works')}
                className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('about')}
                className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                About
              </button>
              <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
                <Link
                  to="/login"
                  className="btn-secondary w-full"
                  onClick={() => setMobileOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn-primary w-full"
                  onClick={() => setMobileOpen(false)}
                >
                  Get Started
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between rounded-xl bg-brand-50/70 px-3 py-2.5 mb-2">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
                  <p className="text-xs text-slate-600">Class {user?.classLevel}</p>
                </div>
                <Link
                  to="/profile"
                  className="text-xs font-semibold text-brand-700 underline"
                  onClick={() => setMobileOpen(false)}
                >
                  Edit Profile
                </Link>
              </div>
              <NavLink to="/dashboard" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <div className="py-1">Dashboard</div>
              </NavLink>
              <NavLink to="/assessment" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <div className="py-1">Career Assessment</div>
              </NavLink>
              <NavLink to="/careers" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <div className="py-1">Explore Careers</div>
              </NavLink>
              <NavLink to="/assistant" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <div className="py-1">AI Career Assistant</div>
              </NavLink>
              <NavLink to="/saved-careers" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <div className="py-1">Saved Careers</div>
              </NavLink>
              <NavLink to="/history" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <div className="py-1">Assessment History</div>
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  <div className="py-1 text-purple-700">Admin Panel</div>
                </NavLink>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="w-full mt-2 flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
