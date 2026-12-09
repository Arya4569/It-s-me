import React, { useMemo, useState } from 'react';
import { Sprout, Check, Edit3, Trash2, Calendar, ArrowLeftRight, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ImprovementEntry } from '../../types';
import { formatFullDate, getTodayISO, getYesterdayISO } from '../../utils/date';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { EmptyState } from '../common/EmptyState';

interface ImprovementFormState {
  date: string;
  learnedToday: string;
  studyTime: string;
  careerAction: string;
  skillPracticed: string;
  goodHabit: string;
  personalGrowth: string;
  comparedToYesterday: string;
  mistakeCorrected: string;
  improveTomorrow: string;
}

const emptyImprovement = (date = getTodayISO()): ImprovementFormState => ({
  date,
  learnedToday: '',
  studyTime: '',
  careerAction: '',
  skillPracticed: '',
  goodHabit: '',
  personalGrowth: '',
  comparedToYesterday: '',
  mistakeCorrected: '',
  improveTomorrow: '',
});

const QUESTIONS: { key: keyof Omit<ImprovementFormState, 'date'>; label: string; placeholder: string }[] = [
  {
    key: 'learnedToday',
    label: '1. What new thing did I learn today?',
    placeholder: 'A concept, insight, or small discovery...',
  },
  {
    key: 'studyTime',
    label: '2. How much time did I study today?',
    placeholder: 'e.g., 2 hours of focused study, 45 minutes reading...',
  },
  {
    key: 'careerAction',
    label: '3. What did I do for my career?',
    placeholder: 'Projects, applications, networking, learning...',
  },
  {
    key: 'skillPracticed',
    label: '4. What skill did I practice?',
    placeholder: 'Coding, communication, writing, problem solving...',
  },
  {
    key: 'goodHabit',
    label: '5. What good habit did I follow today?',
    placeholder: 'Woke up early, drank water, stayed patient, walked...',
  },
  {
    key: 'personalGrowth',
    label: '6. What did I do for my personal growth?',
    placeholder: 'Mindset, health, emotional maturity, reading...',
  },
  {
    key: 'comparedToYesterday',
    label: '7. What improvement did I make compared to yesterday?',
    placeholder: 'Even one small step forward matters...',
  },
  {
    key: 'mistakeCorrected',
    label: '8. What mistake did I correct today?',
    placeholder: 'Something you noticed and handled better...',
  },
  {
    key: 'improveTomorrow',
    label: '9. What do I want to improve tomorrow?',
    placeholder: 'One gentle promise for tomorrow...',
  },
];

export const ImprovementSection: React.FC = () => {
  const { data, saveImprovement, deleteImprovement, showToast } = useApp();
  const today = getTodayISO();
  const yesterday = getYesterdayISO(today);

  const [form, setForm] = useState<ImprovementFormState>(() => emptyImprovement(today));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAllQuestions, setShowAllQuestions] = useState<boolean>(false);
  const [dateFilter, setDateFilter] = useState<string>('');
  const [showCompare, setShowCompare] = useState<boolean>(false);
  const [compareLeftDate, setCompareLeftDate] = useState<string>(yesterday);
  const [compareRightDate, setCompareRightDate] = useState<string>(today);
  const [deleteTarget, setDeleteTarget] = useState<ImprovementEntry | null>(null);
  const [error, setError] = useState<string>('');

  const updateField = (key: keyof ImprovementFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hasAnswer = QUESTIONS.some((q) => form[q.key].trim().length > 0);
    if (!form.date) {
      setError('Please pick a date.');
      return;
    }
    if (!hasAnswer) {
      setError('Please answer at least one question before saving.');
      return;
    }

    saveImprovement(form, editingId || undefined);
    showToast(
      editingId
        ? 'Improvement entry updated.'
        : 'Daily improvement saved. Keep growing! ♡'
    );
    setEditingId(null);
    setForm(emptyImprovement(today));
    setShowAllQuestions(false);
  };

  const handleEdit = (entry: ImprovementEntry) => {
    setEditingId(entry.id);
    setForm({
      date: entry.date,
      learnedToday: entry.learnedToday,
      studyTime: entry.studyTime,
      careerAction: entry.careerAction,
      skillPracticed: entry.skillPracticed,
      goodHabit: entry.goodHabit,
      personalGrowth: entry.personalGrowth,
      comparedToYesterday: entry.comparedToYesterday,
      mistakeCorrected: entry.mistakeCorrected,
      improveTomorrow: entry.improveTomorrow,
    });
    const hasExtra = Boolean(
      entry.careerAction ||
        entry.skillPracticed ||
        entry.goodHabit ||
        entry.personalGrowth ||
        entry.comparedToYesterday ||
        entry.mistakeCorrected
    );
    setShowAllQuestions(hasExtra);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(emptyImprovement(today));
    setShowAllQuestions(false);
    setError('');
  };

  const history = useMemo(() => {
    return [...data.improvements]
      .filter((item) => (!dateFilter ? true : item.date === dateFilter))
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [data.improvements, dateFilter]);

  const leftCompareEntry = useMemo(
    () => data.improvements.find((i) => i.date === compareLeftDate) || null,
    [data.improvements, compareLeftDate]
  );
  const rightCompareEntry = useMemo(
    () => data.improvements.find((i) => i.date === compareRightDate) || null,
    [data.improvements, compareRightDate]
  );

  return (
    <div className="space-y-6 animate-gentle">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold">
            My Self Improvement
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Becoming better every day — written honestly in your own words.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCompare((s) => !s)}
          className="btn-secondary self-start"
        >
          <ArrowLeftRight className="w-4 h-4" />
          <span>{showCompare ? 'Hide Comparison' : 'Compare Yesterday & Today'}</span>
        </button>
      </div>

      {/* Compare Yesterday & Today Panel */}
      {showCompare && (
        <section className="surface-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif-display text-2xl font-semibold">
                Compare Two Days
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Read yesterday&apos;s and today&apos;s reflections side by side.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <input
                type="date"
                value={compareLeftDate}
                onChange={(e) => setCompareLeftDate(e.target.value)}
                className="input-field !py-1.5 text-sm flex-1 sm:flex-none sm:!w-auto"
                aria-label="First comparison date"
              />
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                vs
              </span>
              <input
                type="date"
                value={compareRightDate}
                onChange={(e) => setCompareRightDate(e.target.value)}
                className="input-field !py-1.5 text-sm flex-1 sm:flex-none sm:!w-auto"
                aria-label="Second comparison date"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              { label: formatFullDate(compareLeftDate), entry: leftCompareEntry },
              { label: formatFullDate(compareRightDate), entry: rightCompareEntry },
            ].map((col, idx) => (
              <div key={idx} className="surface-soft p-5 space-y-3">
                <h3 className="font-serif-display text-xl font-semibold">{col.label}</h3>
                {!col.entry ? (
                  <p className="text-sm italic" style={{ color: 'var(--text-muted)' }}>
                    No improvement entry recorded for this date.
                  </p>
                ) : (
                  <div className="space-y-2.5 text-sm">
                    {QUESTIONS.map((q) => {
                      const val = col.entry![q.key];
                      if (!val) return null;
                      return (
                        <div key={q.key}>
                          <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                            {q.label}
                          </p>
                          <p className="whitespace-pre-wrap mt-0.5">{val}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Daily Improvement Form */}
      <form onSubmit={handleSubmit} className="surface-card p-6 sm:p-8 space-y-5">
        <div
          className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <h2 className="font-serif-display text-2xl font-semibold">
            {editingId ? 'Edit Growth Record' : 'Today’s Self-Improvement Check-in'}
          </h2>
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }} htmlFor="imp-date">
              Date:
            </label>
            <input
              id="imp-date"
              type="date"
              value={form.date}
              onChange={(e) => updateField('date', e.target.value)}
              className="input-field !w-auto !py-1.5 !px-3 text-sm"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {QUESTIONS.filter((q) =>
            showAllQuestions
              ? true
              : q.key === 'learnedToday' || q.key === 'studyTime' || q.key === 'improveTomorrow'
          ).map((q) => (
            <div key={q.key} className="space-y-1.5">
              <label className="block text-sm font-medium" htmlFor={`imp-${q.key}`}>
                {q.label}
              </label>
              <textarea
                id={`imp-${q.key}`}
                rows={2}
                value={form[q.key]}
                onChange={(e) => updateField(q.key, e.target.value)}
                placeholder={q.placeholder}
                className="input-field resize-y"
              />
            </div>
          ))}
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowAllQuestions((s) => !s)}
            className="text-xs font-medium cursor-pointer hover:underline"
            style={{ color: 'var(--accent-lavender-strong)' }}
          >
            {showAllQuestions
              ? '− Show fewer questions'
              : '+ More questions (Career, Skill, Habit, Personal Growth, Mistakes)'}
          </button>
        </div>

        {error && (
          <p className="text-sm" style={{ color: 'var(--accent-pink-strong)' }}>
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
          {editingId && (
            <button type="button" onClick={handleCancelEdit} className="btn-secondary">
              <X className="w-4 h-4" />
              <span>Cancel Edit</span>
            </button>
          )}
          <button type="submit" className="btn-primary">
            <Check className="w-4 h-4" />
            <span>{editingId ? 'Update Record' : 'Save Daily Improvement'}</span>
          </button>
        </div>
      </form>

      {/* My Growth History */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-2xl font-semibold">
              My Growth History ({history.length})
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Read back through every step of your personal growth journey.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Calendar
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="input-field !pl-9 !py-2 text-sm"
                aria-label="Search improvement history by date"
              />
            </div>
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="btn-secondary !py-2 !px-3 text-xs"
              >
                Show All
              </button>
            )}
          </div>
        </div>

        {history.length === 0 ? (
          <EmptyState
            icon={Sprout}
            title={
              data.improvements.length === 0
                ? 'Your growth journal begins today'
                : 'No improvement record on this date'
            }
            description={
              data.improvements.length === 0
                ? 'Fill out the reflection above to record what you learned, practiced, and improved today.'
                : 'Try selecting another date or clear the date filter.'
            }
          />
        ) : (
          <div className="space-y-4">
            {history.map((entry) => (
              <article key={entry.id} className="surface-card p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-serif-display text-xl font-semibold">
                    {formatFullDate(entry.date)}
                  </h3>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(entry)}
                      className="btn-secondary !py-1.5 !px-3 text-xs"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(entry)}
                      className="btn-secondary !py-1.5 !px-3 text-xs"
                      style={{ color: 'var(--accent-pink-strong)' }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-sm">
                  {QUESTIONS.map((q) => {
                    const value = entry[q.key];
                    if (!value) return null;
                    return (
                      <div key={q.key} className="surface-soft p-3.5">
                        <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                          {q.label}
                        </p>
                        <p className="whitespace-pre-wrap leading-relaxed">{value}</p>
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Growth Record"
        message="Are you sure you want to delete this self-improvement record?"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteImprovement(deleteTarget.id);
            if (editingId === deleteTarget.id) handleCancelEdit();
            showToast('Improvement record deleted.', 'info');
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};
