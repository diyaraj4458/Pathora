import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Compass, Eye, EyeOff, ShieldCheck, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { ACADEMIC_INTEREST_OPTIONS, CLASS_LEVELS } from '../utils/constants';

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      classLevel: '10',
      consentAccepted: false,
    },
  });

  const toggleInterest = (interest) => {
    setSelectedInterests((prev) => {
      if (prev.includes(interest)) {
        return prev.filter((item) => item !== interest);
      }
      if (prev.length >= 8) {
        showToast('You can select up to 8 academic interests.', 'info');
        return prev;
      }
      return [...prev, interest];
    });
  };

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await registerUser({
        name: values.name,
        email: values.email,
        password: values.password,
        classLevel: Number(values.classLevel),
        interests: selectedInterests,
        consentAccepted: values.consentAccepted,
      });
      showToast('Account created! Welcome to AI Career Compass.', 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl card-surface p-7 sm:p-9">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-700 to-purple-600 text-white shadow-sm mb-3">
            <Compass className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Create your student account
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Personalized for Classes 9–12. Only minimal academic info is collected.
          </p>
        </div>

        {serverError && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1.5">
                Full Name *
              </label>
              <input
                id="name"
                type="text"
                placeholder="e.g., Ananya Verma"
                className="input-field"
                {...register('name', {
                  required: 'Full name is required',
                  minLength: { value: 2, message: 'Name must be at least 2 characters' },
                })}
              />
              {errors.name && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="classLevel"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Current Class *
              </label>
              <select id="classLevel" className="input-field" {...register('classLevel')}>
                {CLASS_LEVELS.map((cl) => (
                  <option key={cl.value} value={cl.value}>
                    {cl.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
              Email Address *
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="student@example.com"
              className="input-field"
              {...register('email', {
                required: 'Email address is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Please enter a valid email address',
                },
              })}
            />
            {errors.email && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
              Password *
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className="input-field pr-10"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 8, message: 'Password must be at least 8 characters' },
                })}
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.password.message}</p>
            )}
          </div>

          {/* Optional Academic Interests */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Academic Interests <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {ACADEMIC_INTEREST_OPTIONS.map((interest) => {
                const active = selectedInterests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`rounded-full px-3 py-1 text-xs font-medium border transition ${
                      active
                        ? 'bg-brand-700 text-white border-brand-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-brand-300'
                    }`}
                  >
                    {interest}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Privacy & Student Safety Notice */}
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" />
              <div className="text-xs text-teal-900 leading-relaxed">
                <strong>Student Privacy Notice:</strong> We do not ask for phone numbers, home
                addresses, or school IDs. Your assessment responses remain private and are never
                visible to other students. If you are under 18, please review this platform with a
                parent or guardian.
              </div>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
                {...register('consentAccepted', {
                  required: 'Please accept the student privacy notice to create your account.',
                })}
              />
              <span className="text-xs font-medium text-slate-800">
                I understand the privacy notice and that career suggestions are for educational
                exploration (with parental/guardian awareness if under 18).
              </span>
            </label>
            {errors.consentAccepted && (
              <p className="text-xs font-medium text-rose-600">{errors.consentAccepted.message}</p>
            )}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">
            <UserPlus className="h-4 w-4" />
            <span>{isSubmitting ? 'Creating account...' : 'Create Account & Start Exploring'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-900">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
