import React, { useMemo, useState } from 'react';
import { MoonStar, Sparkles, Edit3, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DailyReflection } from '../../types';
import { formatFullDate, getTodayISO } from '../../utils/date';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { EmptyState } from '../common/EmptyState';

interface ReflectionFormState {
  date: string;
  wasGoodDay: string;
  bestThing: string;
  madeUnhappy: string;
  achievedToday: string;
  learnedToday: string;
  doneBetter: string;
  gratefulFor: string;
  betterTomorrow: string;
}

const emptyReflection = (date = getTodayISO()): ReflectionFormState => ({
  date,
  wasGoodDay: '',
  bestThing: '',
  madeUnhappy: '',
  achievedToday: '',
  learnedToday: '',
  doneBetter: '',
  gratefulFor: '',
  betterTomorrow: '',
});

const DAY_ANSWERS = [
  'Yes, it was a good day',
  'It was peaceful',
  'It had ups and downs',
  'It was a tough day',
];

export const ReflectionSection: React.FC = () => {
  const { data, saveReflection, deleteReflection, showToast } = useApp();
  const today = getTodayISO();

  const [form, setForm] = useState<ReflectionFormState>(() => emptyReflection(today));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAllReflection, setShowAllReflection] = useState<boolean>(false);
  const [savedBanner, setSavedBanner] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [deleteTarget, setDeleteTarget] = useState<DailyReflection | null>(null);

  const updateField = (key: keyof ReflectionFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError('');
    if (savedBanner) setSavedBanner(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hasContent = Boolean(
      form.wasGoodDay.trim() ||
        form.bestThing.trim() ||
        form.madeUnhappy.trim() ||
        form.achievedToday.trim() ||
        form.learnedToday.trim() ||
        form.doneBetter.trim() ||
        form.gratefulFor.trim() ||
        form.betterTomorrow.trim()
    );

    if (!form.date) {
      setError('Please select a date.');
      return;
    }
    if (!hasContent) {
      setError('Please answer at least one reflection question before saving your day.');
      return;
    }

    saveReflection(form, editingId || undefined);
    setEditingId(null);
    setForm(emptyReflection(today));
    setShowAllReflection(false);
    setSavedBanner(true);
    showToast('Your day has been saved. Keep growing. ♡');
  };

  const handleEdit = (item: DailyReflection) => {
    setEditingId(item.id);
    setForm({
      date: item.date,
      wasGoodDay: item.wasGoodDay,
      bestThing: item.bestThing,
      madeUnhappy: item.madeUnhappy,
      achievedToday: item.achievedToday,
      learnedToday: item.learnedToday,
      doneBetter: item.doneBetter,
      gratefulFor: item.gratefulFor,
      betterTomorrow: item.betterTomorrow,
    });
    setShowAllReflection(
      Boolean(
        item.bestThing ||
          item.madeUnhappy ||
          item.achievedToday ||
          item.learnedToday ||
          item.doneBetter
      )
    );
    setSavedBanner(false);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pastReflections = useMemo(() => {
    return [...data.reflections].sort(
      (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
    );
  }, [data.reflections]);

  return (
    <div className="space-y-6 animate-gentle">
      {/* Header */}
      <div>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold">
          Daily Reflection — Before I Sleep
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Close your day gently with gratitude, honesty, and a calm promise for tomorrow.
        </p>
      </div>

      {savedBanner && (
        <div
          className="surface-card p-5 flex items-center gap-3 animate-gentle"
          style={{
            background: 'linear-gradient(135deg, var(--bg-lavender-soft), var(--bg-pink-soft))',
          }}
        >
          <Sparkles className="w-5 h-5 shrink-0" style={{ color: 'var(--accent-lavender-strong)' }} />
          <p className="text-sm sm:text-base font-medium">
            Your day has been saved. Keep growing. ♡
          </p>
        </div>
      )}

      {/* Reflection Form */}
      <form onSubmit={handleSubmit} className="surface-card p-6 sm:p-8 space-y-5">
        <div
          className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <h2 className="font-serif-display text-2xl font-semibold">
            {editingId ? 'Edit Daily Reflection' : 'Evening Check-In'}
          </h2>
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }} htmlFor="ref-date">
              Date:
            </label>
            <input
              id="ref-date"
              type="date"
              value={form.date}
              onChange={(e) => updateField('date', e.target.value)}
              className="input-field !w-auto !py-1.5 !px-3 text-sm"
              required
            />
          </div>
        </div>

        {/* 1. Was today a good day? */}
        <div className="space-y-1.5">
          <label className="block text-sm font-medium" htmlFor="ref-good-day">
            1. Was today a good day?
          </label>
          <input
            id="ref-good-day"
            list="reflection-day-options"
            type="text"
            value={form.wasGoodDay}
            onChange={(e) => updateField('wasGoodDay', e.target.value)}
            placeholder="e.g., Yes, it was a good day"
            className="input-field"
          />
          <datalist id="reflection-day-options">
            {DAY_ANSWERS.map((ans) => (
              <option key={ans} value={ans} />
            ))}
          </datalist>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium" htmlFor="ref-grateful">
              What am I grateful for?
            </label>
            <textarea
              id="ref-grateful"
              rows={2}
              value={form.gratefulFor}
              onChange={(e) => updateField('gratefulFor', e.target.value)}
              placeholder="People, health, quiet moments..."
              className="input-field resize-y"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium" htmlFor="ref-tomorrow">
              One thing to do better tomorrow?
            </label>
            <textarea
              id="ref-tomorrow"
              rows={2}
              value={form.betterTomorrow}
              onChange={(e) => updateField('betterTomorrow', e.target.value)}
              placeholder="One gentle intention for tomorrow..."
              className="input-field resize-y"
            />
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowAllReflection((s) => !s)}
            className="text-xs font-medium cursor-pointer hover:underline"
            style={{ color: 'var(--accent-lavender-strong)' }}
          >
            {showAllReflection
              ? '− Fewer questions'
              : '+ More evening questions (Best thing, Unhappy, Achieved, Learned, Better)'}
          </button>
        </div>

        {showAllReflection && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium" htmlFor="ref-best">
                What was the best thing that happened today?
              </label>
              <textarea
                id="ref-best"
                rows={2}
                value={form.bestThing}
                onChange={(e) => updateField('bestThing', e.target.value)}
                placeholder="A moment worth holding onto..."
                className="input-field resize-y"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium" htmlFor="ref-unhappy">
                What made me unhappy?
              </label>
              <textarea
                id="ref-unhappy"
                rows={2}
                value={form.madeUnhappy}
                onChange={(e) => updateField('madeUnhappy', e.target.value)}
                placeholder="Let it go softly before sleep..."
                className="input-field resize-y"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium" htmlFor="ref-achieved">
                What did I achieve today?
              </label>
              <textarea
                id="ref-achieved"
                rows={2}
                value={form.achievedToday}
                onChange={(e) => updateField('achievedToday', e.target.value)}
                placeholder="Big or small, every step counts..."
                className="input-field resize-y"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium" htmlFor="ref-learned">
                What did I learn today?
              </label>
              <textarea
                id="ref-learned"
                rows={2}
                value={form.learnedToday}
                onChange={(e) => updateField('learnedToday', e.target.value)}
                placeholder="Something new about life or yourself..."
                className="input-field resize-y"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-sm font-medium" htmlFor="ref-better">
                What could I have done better?
              </label>
              <textarea
                id="ref-better"
                rows={2}
                value={form.doneBetter}
                onChange={(e) => updateField('doneBetter', e.target.value)}
                placeholder="Reflect kindly without harsh judgment..."
                className="input-field resize-y"
              />
            </div>
          </div>
        )}

        {error && (
          <p className="text-sm" style={{ color: 'var(--accent-pink-strong)' }}>
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyReflection(today));
                setShowAllReflection(false);
              }}
              className="btn-secondary"
            >
              <X className="w-4 h-4" />
              <span>Cancel Edit</span>
            </button>
          )}
          <button type="submit" className="btn-primary px-6 py-3">
            <MoonStar className="w-4 h-4" />
            <span>{editingId ? 'Update My Day' : 'Save My Day'}</span>
          </button>
        </div>
      </form>

      {/* Past Reflections */}
      <section className="space-y-4">
        <h2 className="font-serif-display text-2xl font-semibold">
          Past Reflections ({pastReflections.length})
        </h2>

        {pastReflections.length === 0 ? (
          <EmptyState
            icon={MoonStar}
            title="No evening reflections saved yet"
            description="Answer the quiet questions above and tap 'Save My Day' before going to sleep."
          />
        ) : (
          <div className="space-y-4">
            {pastReflections.map((r) => (
              <article key={r.id} className="surface-card p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif-display text-xl font-semibold">
                      {formatFullDate(r.date)}
                    </h3>
                    {r.wasGoodDay && (
                      <p className="text-xs mt-0.5" style={{ color: 'var(--accent-lavender-strong)' }}>
                        {r.wasGoodDay}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(r)}
                      className="btn-secondary !py-1.5 !px-3 text-xs"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(r)}
                      className="btn-secondary !py-1.5 !px-3 text-xs"
                      style={{ color: 'var(--accent-pink-strong)' }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-sm">
                  {r.bestThing && (
                    <div className="surface-soft p-3.5">
                      <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                        Best thing today
                      </p>
                      <p className="whitespace-pre-wrap">{r.bestThing}</p>
                    </div>
                  )}
                  {r.madeUnhappy && (
                    <div className="surface-soft p-3.5">
                      <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                        What made me unhappy
                      </p>
                      <p className="whitespace-pre-wrap">{r.madeUnhappy}</p>
                    </div>
                  )}
                  {r.achievedToday && (
                    <div className="surface-soft p-3.5">
                      <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                        Achieved today
                      </p>
                      <p className="whitespace-pre-wrap">{r.achievedToday}</p>
                    </div>
                  )}
                  {r.learnedToday && (
                    <div className="surface-soft p-3.5">
                      <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                        Learned today
                      </p>
                      <p className="whitespace-pre-wrap">{r.learnedToday}</p>
                    </div>
                  )}
                  {r.doneBetter && (
                    <div className="surface-soft p-3.5">
                      <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                        Could have done better
                      </p>
                      <p className="whitespace-pre-wrap">{r.doneBetter}</p>
                    </div>
                  )}
                  {r.gratefulFor && (
                    <div className="surface-soft p-3.5">
                      <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                        Grateful for
                      </p>
                      <p className="whitespace-pre-wrap">{r.gratefulFor}</p>
                    </div>
                  )}
                  {r.betterTomorrow && (
                    <div
                      className="md:col-span-2 p-3.5 rounded-2xl"
                      style={{ backgroundColor: 'var(--bg-lavender-soft)' }}
                    >
                      <p
                        className="text-xs font-semibold mb-1"
                        style={{ color: 'var(--accent-lavender-strong)' }}
                      >
                        One thing to do better tomorrow
                      </p>
                      <p className="whitespace-pre-wrap font-medium">{r.betterTomorrow}</p>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Daily Reflection"
        message="Are you sure you want to delete this daily reflection?"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteReflection(deleteTarget.id);
            if (editingId === deleteTarget.id) {
              setEditingId(null);
              setForm(emptyReflection(today));
            }
            showToast('Daily reflection deleted.', 'info');
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};
