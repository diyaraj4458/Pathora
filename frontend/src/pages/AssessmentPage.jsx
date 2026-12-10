import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { ConfirmModal } from '../components/UIPrimitives';

export default function AssessmentPage() {
  const [searchParams] = useSearchParams();
  const forceNew = searchParams.get('new') === '1';
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [questions, setQuestions] = useState([]);
  const [assessmentId, setAssessmentId] = useState(null);
  const [answersMap, setAnswersMap] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [resumed, setResumed] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showRestartModal, setShowRestartModal] = useState(false);
  const [error, setError] = useState('');

  const initAssessment = useCallback(async (restart = false) => {
    setLoading(true);
    setError('');
    try {
      const [qRes, startRes] = await Promise.all([
        api.get('/assessment/questions'),
        api.post('/assessment/start', { restart }),
      ]);

      const qs = qRes.data.questions || [];
      const assessment = startRes.data.assessment;
      const initialAnswers = {};

      for (const ans of assessment.answers || []) {
        initialAnswers[String(ans.questionId)] = ans.selectedValues || [];
      }

      setQuestions(qs);
      setAssessmentId(assessment._id);
      setAnswersMap(initialAnswers);
      setResumed(Boolean(startRes.data.resumed));

      const safeStep = Math.min(Math.max(0, assessment.currentStep || 0), Math.max(0, qs.length - 1));
      setCurrentIndex(safeStep);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initAssessment(forceNew);
  }, [initAssessment, forceNew]);

  const currentQuestion = questions[currentIndex];
  const answeredCount = useMemo(
    () => Object.values(answersMap).filter((vals) => Array.isArray(vals) && vals.length > 0).length,
    [answersMap]
  );

  const serializeAnswers = (mapObj) =>
    Object.entries(mapObj)
      .filter(([, vals]) => Array.isArray(vals) && vals.length > 0)
      .map(([questionId, selectedValues]) => ({ questionId, selectedValues }));

  const persistProgress = async (nextStep = currentIndex, mapOverride = answersMap, silent = true) => {
    if (!assessmentId) return;
    setSaving(true);
    try {
      await api.put(`/assessment/${assessmentId}/answers`, {
        answers: serializeAnswers(mapOverride),
        currentStep: nextStep,
      });
      if (!silent) {
        showToast('Your assessment progress has been saved!', 'success');
      }
    } catch (err) {
      if (!silent) showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSelectOption = (optionValue) => {
    if (!currentQuestion) return;
    const qId = String(currentQuestion._id);
    const currentVals = answersMap[qId] || [];

    let updatedVals;
    if (currentQuestion.questionType === 'multiple') {
      const maxSel = currentQuestion.maxSelections || 2;
      if (currentVals.includes(optionValue)) {
        updatedVals = currentVals.filter((v) => v !== optionValue);
      } else {
        if (currentVals.length >= maxSel) {
          showToast(`You can select up to ${maxSel} options for this question.`, 'info');
          return;
        }
        updatedVals = [...currentVals, optionValue];
      }
    } else {
      updatedVals = [optionValue];
    }

    const nextMap = { ...answersMap, [qId]: updatedVals };
    setAnswersMap(nextMap);
  };

  const handleNext = async () => {
    const nextIdx = Math.min(questions.length - 1, currentIndex + 1);
    setCurrentIndex(nextIdx);
    await persistProgress(nextIdx, answersMap, true);
  };

  const handleBack = async () => {
    const prevIdx = Math.max(0, currentIndex - 1);
    setCurrentIndex(prevIdx);
    await persistProgress(prevIdx, answersMap, true);
  };

  const handleSubmitConfirmed = async () => {
    setSubmitting(true);
    try {
      const { data } = await api.post(`/assessment/${assessmentId}/submit`, {
        answers: serializeAnswers(answersMap),
      });
      setShowSubmitModal(false);
      showToast('Assessment completed! Here are your personalized matches.', 'success');
      navigate(`/results/${data.recommendation._id}`, { replace: true });
    } catch (err) {
      setShowSubmitModal(false);
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 space-y-4 animate-pulse">
        <div className="h-5 w-48 bg-slate-200 rounded" />
        <div className="h-3 w-full bg-slate-200 rounded-full" />
        <div className="h-80 bg-white rounded-3xl border border-slate-200" />
      </div>
    );
  }

  if (error || questions.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Could not load assessment
        </h1>
        <p className="text-sm text-slate-600">
          {error || 'No active assessment questions were found.'}
        </p>
        <button type="button" onClick={() => initAssessment(false)} className="btn-primary">
          Try Again
        </button>
      </div>
    );
  }

  const currentSelected = answersMap[String(currentQuestion._id)] || [];
  const progressPercent = Math.round((answeredCount / questions.length) * 100);
  const minRequired = questions.length <= 10 ? questions.length : Math.ceil(questions.length * 0.7);
  const canSubmit = answeredCount >= minRequired;
  const isLast = currentIndex === questions.length - 1;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-700">
            <ClipboardCheck className="h-4 w-4" />
            <span>Career Interest Assessment</span>
            {resumed && (
              <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-semibold text-amber-800 normal-case">
                Resumed saved session
              </span>
            )}
          </div>
          <h1 className="mt-1 font-display text-xl sm:text-2xl font-bold text-slate-900">
            Question {currentIndex + 1} of {questions.length}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => persistProgress(currentIndex, answersMap, false)}
            disabled={saving}
            className="btn-secondary py-2 px-3.5 text-xs"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? 'Saving...' : 'Save Progress'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowRestartModal(true)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            title="Start over"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Restart</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-medium text-slate-600">
          <span>
            {answeredCount} of {questions.length} answered
          </span>
          <span>{progressPercent}% complete</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-600 to-teal-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="card-surface p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-brand-50 border border-brand-200 px-3 py-1 text-xs font-semibold text-brand-800">
            {currentQuestion.category}
          </span>
          <span className="text-xs font-medium text-slate-500 capitalize">
            {currentQuestion.questionType === 'multiple'
              ? `Choose up to ${currentQuestion.maxSelections || 2}`
              : currentQuestion.questionType === 'likert'
              ? 'Agreement Scale'
              : currentQuestion.questionType === 'scenario'
              ? 'Scenario Choice'
              : 'Single Choice'}
          </span>
        </div>

        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
            {currentQuestion.questionText}
          </h2>
          {currentQuestion.helperText && (
            <p className="mt-1.5 text-sm text-slate-500">{currentQuestion.helperText}</p>
          )}
        </div>

        {/* Options */}
        {currentQuestion.questionType === 'likert' ? (
          <div className="grid gap-2.5 sm:grid-cols-5 pt-2">
            {currentQuestion.options.map((opt) => {
              const selected = currentSelected.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelectOption(opt.value)}
                  className={`flex flex-col items-center justify-center rounded-2xl border p-4 text-center transition-all ${
                    selected
                      ? 'border-brand-600 bg-brand-50 text-brand-900 ring-2 ring-brand-500/20 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-slate-50'
                  }`}
                >
                  <div
                    className={`mb-2 flex h-6 w-6 items-center justify-center rounded-full border ${
                      selected
                        ? 'border-brand-700 bg-brand-700 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" />}
                  </div>
                  <span className="text-xs font-semibold leading-tight">{opt.label}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            {currentQuestion.options.map((opt) => {
              const selected = currentSelected.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelectOption(opt.value)}
                  className={`w-full flex items-center justify-between gap-4 rounded-2xl border px-4 py-3.5 text-left transition-all ${
                    selected
                      ? 'border-brand-600 bg-brand-50/80 text-brand-950 ring-2 ring-brand-500/20 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-brand-300 hover:bg-slate-50/80'
                  }`}
                >
                  <span className="text-sm sm:text-base font-medium leading-snug">
                    {opt.label}
                  </span>
                  <div
                    className={`flex h-6 w-6 shrink-0 items-center justify-center ${
                      currentQuestion.questionType === 'multiple' ? 'rounded-md' : 'rounded-full'
                    } border ${
                      selected
                        ? 'border-brand-700 bg-brand-700 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentIndex === 0}
            className="btn-secondary"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2.5">
            {!isLast ? (
              <button type="button" onClick={handleNext} className="btn-primary">
                <span>{currentSelected.length > 0 ? 'Next' : 'Skip for Now'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowSubmitModal(true)}
                disabled={!canSubmit || submitting}
                className="btn-primary bg-teal-600 hover:bg-teal-700"
              >
                <Sparkles className="h-4 w-4" />
                <span>Submit Assessment</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Quick Question Navigator */}
      <div className="card-surface p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="font-semibold">Jump to question</span>
          {canSubmit && !isLast && (
            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="font-semibold text-teal-700 hover:underline inline-flex items-center gap-1"
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Ready to submit
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {questions.map((q, idx) => {
            const isAnswered = (answersMap[String(q._id)] || []).length > 0;
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q._id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`h-7 w-7 rounded-lg text-xs font-semibold transition ${
                  isCurrent
                    ? 'bg-brand-700 text-white ring-2 ring-brand-400/50'
                    : isAnswered
                    ? 'bg-teal-100 text-teal-800 hover:bg-teal-200'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
                title={`Question ${idx + 1}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Confirm Submit Modal */}
      <ConfirmModal
        open={showSubmitModal}
        title="Submit your Career Assessment?"
        description={`You have answered ${answeredCount} of ${questions.length} questions. We will compute your interest profile, match careers across all categories, and request personalized Gemini explanations.`}
        confirmText={submitting ? 'Analyzing...' : 'Submit & View Results'}
        loading={submitting}
        onConfirm={handleSubmitConfirmed}
        onCancel={() => setShowSubmitModal(false)}
      />

      {/* Confirm Restart Modal */}
      <ConfirmModal
        open={showRestartModal}
        title="Start a fresh assessment?"
        description="This will clear your current unsaved/in-progress answers and start again from Question 1."
        confirmText="Restart Assessment"
        variant="danger"
        onConfirm={() => {
          setShowRestartModal(false);
          initAssessment(true);
        }}
        onCancel={() => setShowRestartModal(false)}
      />
    </div>
  );
}
