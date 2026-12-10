import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  ClipboardList,
  Edit3,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { ConfirmModal } from '../components/UIPrimitives';
import { CAREER_CATEGORIES, formatDate } from '../utils/constants';

const QUESTION_CATEGORIES = [
  'Subject Interests',
  'Preferred Activities',
  'Problem-Solving Preferences',
  'Creativity & Imagination',
  'Analytical Thinking',
  'Practical & Hands-On Interests',
  'Research & Curiosity',
  'Communication & Social Interaction',
  'Leadership & Teamwork',
  'Preferred Working Environment',
];

const EMPTY_CAREER_FORM = {
  title: '',
  slug: '',
  category: CAREER_CATEGORIES[0],
  shortDescription: '',
  description: '',
  skillsText: '',
  subjectsText: '',
  educationPathsText: '',
  relatedText: '',
};

const EMPTY_QUESTION_FORM = {
  questionText: '',
  helperText: '',
  category: QUESTION_CATEGORIES[0],
  questionType: 'single',
  order: 29,
  maxSelections: 1,
  active: true,
  optionsText: 'Strongly Interested | opt_1 | analytical:4,research:3\nModerately Interested | opt_2 | analytical:2',
};

export default function AdminPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('overview');

  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [careers, setCareers] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Career modal state
  const [careerModalOpen, setCareerModalOpen] = useState(false);
  const [editingCareerId, setEditingCareerId] = useState(null);
  const [careerForm, setCareerForm] = useState(EMPTY_CAREER_FORM);
  const [savingCareer, setSavingCareer] = useState(false);

  // Question modal state
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [questionForm, setQuestionForm] = useState(EMPTY_QUESTION_FORM);
  const [savingQuestion, setSavingQuestion] = useState(false);

  // Delete confirm state
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, studentsRes, careersRes, questionsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/students'),
        api.get('/careers'),
        api.get('/admin/questions'),
      ]);
      setStats(statsRes.data.stats);
      setStudents(studentsRes.data.students || []);
      setCareers(careersRes.data.careers || []);
      setQuestions(questionsRes.data.questions || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  // Career CRUD handlers
  const openCreateCareer = () => {
    setEditingCareerId(null);
    setCareerForm(EMPTY_CAREER_FORM);
    setCareerModalOpen(true);
  };

  const openEditCareer = (career) => {
    setEditingCareerId(career._id);
    setCareerForm({
      title: career.title || '',
      slug: career.slug || '',
      category: career.category || CAREER_CATEGORIES[0],
      shortDescription: career.shortDescription || '',
      description: career.description || '',
      skillsText: (career.skills || []).join(', '),
      subjectsText: (career.relevantSubjects || []).join(', '),
      educationPathsText: (career.educationPaths || []).join('\n'),
      relatedText: (career.relatedCareers || []).join(', '),
    });
    setCareerModalOpen(true);
  };

  const handleSaveCareer = async (e) => {
    e.preventDefault();
    setSavingCareer(true);
    const splitComma = (str) =>
      str
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    const splitLines = (str) =>
      str
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

    const payload = {
      title: careerForm.title.trim(),
      slug:
        careerForm.slug.trim() ||
        careerForm.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
      category: careerForm.category,
      shortDescription: careerForm.shortDescription.trim(),
      description: careerForm.description.trim(),
      skills: splitComma(careerForm.skillsText),
      relevantSubjects: splitComma(careerForm.subjectsText),
      educationPaths: splitLines(careerForm.educationPathsText),
      relatedCareers: splitComma(careerForm.relatedText),
    };

    try {
      if (editingCareerId) {
        await api.put(`/admin/careers/${editingCareerId}`, payload);
        showToast('Career profile updated.', 'success');
      } else {
        await api.post('/admin/careers', payload);
        showToast('Career profile created.', 'success');
      }
      setCareerModalOpen(false);
      await loadAllAdminData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingCareer(false);
    }
  };

  // Question CRUD handlers
  const openCreateQuestion = () => {
    setEditingQuestionId(null);
    setQuestionForm({
      ...EMPTY_QUESTION_FORM,
      order: questions.length + 1,
    });
    setQuestionModalOpen(true);
  };

  const openEditQuestion = (q) => {
    setEditingQuestionId(q._id);
    const formattedOpts = (q.options || [])
      .map((opt) => {
        const weights = Object.entries(opt.traitWeights || {})
          .filter(([, v]) => Number(v) !== 0)
          .map(([k, v]) => `${k}:${v}`)
          .join(',');
        return `${opt.label} | ${opt.value} | ${weights}`;
      })
      .join('\n');

    setQuestionForm({
      questionText: q.questionText,
      helperText: q.helperText || '',
      category: q.category,
      questionType: q.questionType,
      order: q.order,
      maxSelections: q.maxSelections || 1,
      active: q.active !== false,
      optionsText: formattedOpts,
    });
    setQuestionModalOpen(true);
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    setSavingQuestion(true);
    try {
      const parsedOptions = questionForm.optionsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, idx) => {
          const [labelRaw, valueRaw, weightsRaw] = line.split('|').map((p) => (p || '').trim());
          const traitWeights = {};
          if (weightsRaw) {
            for (const pair of weightsRaw.split(',')) {
              const [k, v] = pair.split(':').map((x) => x.trim());
              if (k && v !== undefined && !Number.isNaN(Number(v))) {
                traitWeights[k] = Number(v);
              }
            }
          }
          return {
            label: labelRaw || `Option ${idx + 1}`,
            value: valueRaw || `opt_${idx + 1}`,
            traitWeights,
          };
        });

      const payload = {
        questionText: questionForm.questionText.trim(),
        helperText: questionForm.helperText.trim(),
        category: questionForm.category,
        questionType: questionForm.questionType,
        order: Number(questionForm.order),
        maxSelections: Number(questionForm.maxSelections) || 1,
        active: Boolean(questionForm.active),
        options: parsedOptions,
      };

      if (editingQuestionId) {
        await api.put(`/admin/questions/${editingQuestionId}`, payload);
        showToast('Assessment question updated.', 'success');
      } else {
        await api.post('/admin/questions', payload);
        showToast('Assessment question created.', 'success');
      }
      setQuestionModalOpen(false);
      await loadAllAdminData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingQuestion(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === 'career') {
        await api.delete(`/admin/careers/${deleteTarget.id}`);
        showToast('Career deleted.', 'info');
      } else {
        await api.delete(`/admin/questions/${deleteTarget.id}`);
        showToast('Question deleted.', 'info');
      }
      setDeleteTarget(null);
      await loadAllAdminData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const toggleQuestionActive = async (q) => {
    try {
      await api.put(`/admin/questions/${q._id}`, { active: !q.active });
      showToast(`Question ${!q.active ? 'activated' : 'paused'}.`, 'info');
      await loadAllAdminData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview & Stats', icon: BarChart3 },
    { id: 'students', label: `Students (${students.length})`, icon: Users },
    { id: 'careers', label: `Careers (${careers.length})`, icon: Briefcase },
    { id: 'questions', label: `Questions (${questions.length})`, icon: ClipboardList },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-700">
            <ShieldCheck className="h-4 w-4" />
            <span>Protected Admin Console</span>
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Platform Management
          </h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                active
                  ? 'bg-brand-700 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-white rounded-2xl border border-slate-200" />
          ))}
        </div>
      ) : (
        <>
          {/* TAB: OVERVIEW */}
          {tab === 'overview' && stats && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Registered Students', value: stats.totalStudents },
                  { label: 'Completed Assessments', value: stats.completedAssessments },
                  { label: 'Career Profiles', value: stats.totalCareers },
                  {
                    label: 'Active Questions',
                    value: `${stats.activeQuestions} / ${stats.totalQuestions}`,
                  },
                ].map((kpi) => (
                  <div key={kpi.label} className="card-surface p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {kpi.label}
                    </p>
                    <p className="mt-2 font-display text-3xl font-extrabold text-slate-900">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="card-surface p-6">
                  <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
                    Careers by Category
                  </h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.careerCategories || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="category" tick={{ fontSize: 10 }} interval={0} angle={-12} textAnchor="end" height={55} />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#4338ca" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="card-surface p-6">
                  <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
                    Students by Class Level
                  </h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={(stats.classDistribution || []).map((c) => ({
                          name: `Class ${c.classLevel}`,
                          count: c.count,
                        }))}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="name" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#0d9488" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: STUDENTS */}
          {tab === 'students' && (
            <div className="card-surface overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5">Student</th>
                      <th className="px-5 py-3.5">Class</th>
                      <th className="px-5 py-3.5">Stated Interests</th>
                      <th className="px-5 py-3.5">Assessments</th>
                      <th className="px-5 py-3.5">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {students.map((s) => (
                      <tr key={s._id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-900">{s.name}</p>
                          <p className="text-xs text-slate-500">{s.email}</p>
                        </td>
                        <td className="px-5 py-3.5">Class {s.classLevel}</td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {s.interests?.length ? s.interests.join(', ') : '—'}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-teal-700">
                          {s.completedAssessments}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-500">
                          {formatDate(s.createdAt)}
                        </td>
                      </tr>
                    ))}
                    {students.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                          No students registered yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: CAREERS */}
          {tab === 'careers' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button type="button" onClick={openCreateCareer} className="btn-primary">
                  <Plus className="h-4 w-4" />
                  <span>Add Career Profile</span>
                </button>
              </div>
              <div className="card-surface overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-3.5">Title</th>
                        <th className="px-5 py-3.5">Category</th>
                        <th className="px-5 py-3.5">Summary</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {careers.map((c) => (
                        <tr key={c._id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3.5 font-semibold text-slate-900">{c.title}</td>
                          <td className="px-5 py-3.5 text-xs font-medium text-brand-700">
                            {c.category}
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-600 max-w-md truncate">
                            {c.shortDescription}
                          </td>
                          <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openEditCareer(c)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                            >
                              <Edit3 className="h-3.5 w-3.5" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({ type: 'career', id: c._id, title: c.title })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: QUESTIONS */}
          {tab === 'questions' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button type="button" onClick={openCreateQuestion} className="btn-primary">
                  <Plus className="h-4 w-4" />
                  <span>Add Assessment Question</span>
                </button>
              </div>
              <div className="space-y-3">
                {questions.map((q) => (
                  <div
                    key={q._id}
                    className="card-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-brand-700">#{q.order}</span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                          {q.category}
                        </span>
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-medium text-indigo-700 uppercase">
                          {q.questionType}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleQuestionActive(q)}
                          className={`rounded-full px-2.5 py-0.5 font-semibold ${
                            q.active
                              ? 'bg-teal-50 text-teal-800 border border-teal-200'
                              : 'bg-slate-100 text-slate-500 border border-slate-200'
                          }`}
                        >
                          {q.active ? 'Active' : 'Paused'}
                        </button>
                      </div>
                      <p className="text-sm font-semibold text-slate-900">{q.questionText}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditQuestion(q)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            type: 'question',
                            id: q._id,
                            title: `Question #${q.order}`,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Career Modal */}
      {careerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-elevated max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-bold text-slate-900">
                {editingCareerId ? 'Edit Career Profile' : 'Add Career Profile'}
              </h3>
              <button
                type="button"
                onClick={() => setCareerModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCareer} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Title *</label>
                  <input
                    required
                    className="input-field"
                    value={careerForm.title}
                    onChange={(e) => setCareerForm({ ...careerForm, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    className="input-field"
                    value={careerForm.category}
                    onChange={(e) => setCareerForm({ ...careerForm, category: e.target.value })}
                  >
                    {CAREER_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Short Description *
                </label>
                <input
                  required
                  maxLength={260}
                  className="input-field"
                  value={careerForm.shortDescription}
                  onChange={(e) =>
                    setCareerForm({ ...careerForm, shortDescription: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Detailed Description *
                </label>
                <textarea
                  required
                  rows={3}
                  className="input-field"
                  value={careerForm.description}
                  onChange={(e) => setCareerForm({ ...careerForm, description: e.target.value })}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Skills (comma-separated)
                  </label>
                  <input
                    className="input-field"
                    value={careerForm.skillsText}
                    onChange={(e) => setCareerForm({ ...careerForm, skillsText: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Relevant Subjects (comma-separated)
                  </label>
                  <input
                    className="input-field"
                    value={careerForm.subjectsText}
                    onChange={(e) => setCareerForm({ ...careerForm, subjectsText: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Education Pathways (one per line)
                </label>
                <textarea
                  rows={2}
                  className="input-field"
                  value={careerForm.educationPathsText}
                  onChange={(e) =>
                    setCareerForm({ ...careerForm, educationPathsText: e.target.value })
                  }
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCareerModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={savingCareer} className="btn-primary">
                  {savingCareer ? 'Saving...' : 'Save Career'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Question Modal */}
      {questionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-elevated max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-bold text-slate-900">
                {editingQuestionId ? 'Edit Assessment Question' : 'Add Assessment Question'}
              </h3>
              <button
                type="button"
                onClick={() => setQuestionModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestion} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Question Text *
                </label>
                <input
                  required
                  className="input-field"
                  value={questionForm.questionText}
                  onChange={(e) =>
                    setQuestionForm({ ...questionForm, questionText: e.target.value })
                  }
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    className="input-field"
                    value={questionForm.category}
                    onChange={(e) => setQuestionForm({ ...questionForm, category: e.target.value })}
                  >
                    {QUESTION_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Type *</label>
                  <select
                    className="input-field"
                    value={questionForm.questionType}
                    onChange={(e) =>
                      setQuestionForm({ ...questionForm, questionType: e.target.value })
                    }
                  >
                    <option value="single">single</option>
                    <option value="multiple">multiple</option>
                    <option value="likert">likert</option>
                    <option value="scenario">scenario</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Order *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    className="input-field"
                    value={questionForm.order}
                    onChange={(e) => setQuestionForm({ ...questionForm, order: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Options (one per line: Label | value | trait:weight,trait:weight)
                </label>
                <textarea
                  rows={4}
                  required
                  className="input-field font-mono text-xs"
                  value={questionForm.optionsText}
                  onChange={(e) =>
                    setQuestionForm({ ...questionForm, optionsText: e.target.value })
                  }
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setQuestionModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={savingQuestion} className="btn-primary">
                  {savingQuestion ? 'Saving...' : 'Save Question'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.title}?`}
        description="This action cannot be undone."
        confirmText="Delete"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
