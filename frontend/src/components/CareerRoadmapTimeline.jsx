import { CheckCircle2, GraduationCap, Compass, BookOpen, Award } from 'lucide-react';

export default function CareerRoadmapTimeline({ roadmap, classLevel = 10 }) {
  if (!roadmap) return null;

  const isClass9_10 = Number(classLevel) <= 10;
  const isClass11_12 = Number(classLevel) >= 11;

  const stages = [
    {
      key: 'class9_10',
      title: 'Class 9–10 Foundation',
      subtitle: 'Build curiosity & core habits',
      items: roadmap.class9_10 || [],
      isCurrent: isClass9_10,
      icon: BookOpen,
    },
    {
      key: 'class11_12',
      title: 'Class 11–12 Exploration',
      subtitle: 'Subject choices & hands-on exposure',
      items: roadmap.class11_12 || [],
      isCurrent: isClass11_12,
      icon: Compass,
    },
    {
      key: 'after12',
      title: 'After Class 12',
      subtitle: 'Undergraduate options & practical skills',
      items: roadmap.after12 || [],
      isCurrent: false,
      icon: GraduationCap,
    },
    {
      key: 'higherEducation',
      title: 'Higher Education & Beyond',
      subtitle: 'Specialization, portfolio & growth',
      items: roadmap.higherEducation || [],
      isCurrent: false,
      icon: Award,
    },
  ];

  return (
    <div className="space-y-4">
      {stages.map((stage, idx) => {
        const Icon = stage.icon;
        return (
          <div
            key={stage.key}
            className={`relative rounded-2xl border p-5 transition ${
              stage.isCurrent
                ? 'border-brand-300 bg-brand-50/50 shadow-sm'
                : 'border-slate-200/80 bg-white'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    stage.isCurrent
                      ? 'bg-brand-700 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-display text-base font-bold text-slate-900">
                    {idx + 1}. {stage.title}
                  </h4>
                  <p className="text-xs text-slate-500">{stage.subtitle}</p>
                </div>
              </div>
              {stage.isCurrent && (
                <span className="inline-flex items-center rounded-full bg-brand-700 px-3 py-0.5 text-xs font-semibold text-white">
                  Your Current Stage (Class {classLevel})
                </span>
              )}
            </div>

            <ul className="space-y-2 pl-1">
              {stage.items.map((step, sIdx) => (
                <li key={sIdx} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 mt-0.5 ${
                      stage.isCurrent ? 'text-brand-600' : 'text-teal-600'
                    }`}
                  />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
