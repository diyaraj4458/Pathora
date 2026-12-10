import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Save, ShieldCheck, UserCircle2 } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ACADEMIC_INTEREST_OPTIONS, CLASS_LEVELS } from '../utils/constants';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const [selectedInterests, setSelectedInterests] = useState(user?.interests || []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      classLevel: String(user?.classLevel || 10),
    },
  });

  useEffect(() => {
    if (user) {
      reset({ name: user.name, classLevel: String(user.classLevel) });
      setSelectedInterests(user.interests || []);
    }
  }, [user, reset]);

  const toggleInterest = (interest) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : prev.length < 12
        ? [...prev, interest]
        : prev
    );
  };

  const onSubmit = async (values) => {
    try {
      const { data } = await api.put('/students/profile', {
        name: values.name,
        classLevel: Number(values.classLevel),
        interests: selectedInterests,
      });
      updateUser(data.user);
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
          <UserCircle2 className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Student Profile</h1>
          <p className="text-sm text-slate-600">
            Keep your class level updated so career roadmaps stay tailored to your stage.
          </p>
        </div>
      </div>

      <div className="card-surface p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profileName" className="block text-sm font-medium text-slate-700 mb-1.5">
                Full Name
              </label>
              <input
                id="profileName"
                type="text"
                className="input-field"
                {...register('name', {
                  required: 'Name is required',
                  minLength: { value: 2, message: 'At least 2 characters' },
                })}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="profileClass" className="block text-sm font-medium text-slate-700 mb-1.5">
                Current Class
              </label>
              <select id="profileClass" className="input-field" {...register('classLevel')}>
                {CLASS_LEVELS.map((cl) => (
                  <option key={cl.value} value={cl.value}>
                    {cl.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="input-field bg-slate-50 text-slate-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Academic Interests ({selectedInterests.length}/12)
            </label>
            <div className="flex flex-wrap gap-2">
              {ACADEMIC_INTEREST_OPTIONS.map((interest) => {
                const active = selectedInterests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium border transition ${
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

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 flex items-start gap-2.5 text-xs text-slate-600">
            <ShieldCheck className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
            <span>
              Your profile collects only essential academic details. Changing your class updates the
              highlighted stage on your Personalized Career Roadmaps.
            </span>
          </div>

          <div className="pt-2">
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              <Save className="h-4 w-4" />
              <span>{isSubmitting ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
