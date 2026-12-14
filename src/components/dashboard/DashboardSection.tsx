import React, { useMemo, useState } from 'react';
import {
  RefreshCw,
  BookHeart,
  MoonStar,
  CheckCircle2,
  Clock,
  Heart,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatFullDate, formatShortDate } from '../../utils/date';
import { formatMoney } from '../../utils/currency';
import { computeMoneySummary } from '../../utils/calculations';
import { getQuoteForDate, MOTIVATIONAL_QUOTES } from '../../data/quotes';

export const DashboardSection: React.FC = () => {
  const { data, todayISO, setActiveSection } = useApp();
  const today = todayISO;
  const defaultQuote = useMemo(() => getQuoteForDate(today), [today]);
  const [quoteIdx, setQuoteIdx] = useState<number | null>(null);

  const activeQuote =
    quoteIdx === null ? defaultQuote : MOTIVATIONAL_QUOTES[quoteIdx % MOTIVATIONAL_QUOTES.length];

  const moneySummary = useMemo(
    () => computeMoneySummary(data.transactions, today),
    [data.transactions, today]
  );
  const todayIncome = moneySummary.dayIncome;
  const todayExpenses = moneySummary.dayExpenses;
  const todayBalance = moneySummary.dayBalance;

  const todayJournalsCount = useMemo(
    () => data.journals.filter((j) => j.date === today).length,
    [data.journals, today]
  );

  const todayImprovementsCount = useMemo(
    () => data.improvements.filter((i) => i.date === today).length,
    [data.improvements, today]
  );

  const recentJournals = useMemo(
    () =>
      [...data.journals]
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
        .slice(0, 3),
    [data.journals]
  );

  const recentLessons = useMemo(
    () =>
      [...data.lifeLessons]
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
        .slice(0, 3),
    [data.lifeLessons]
  );

  const handleNextQuote = () => {
    setQuoteIdx((curr) => {
      if (curr === null) {
        const idx = MOTIVATIONAL_QUOTES.findIndex((q) => q.text === defaultQuote.text);
        return (idx >= 0 ? idx : 0) + 1;
      }
      return curr + 1;
    });
  };

  const trimmedName = data.settings.profileName.trim();

  return (
    <div className="space-y-6 sm:space-y-8 animate-gentle">
      {/* Welcome Header */}
      <section className="surface-card p-5 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium tracking-wide uppercase" style={{ color: 'var(--text-muted)' }}>
              {formatFullDate(today)}
            </p>
            <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold tracking-tight">
              {trimmedName ? `Welcome back, ${trimmedName} ♡` : 'Welcome to your little world ♡'}
            </h1>
            <div className="pt-1 flex items-start sm:items-center gap-2">
              <p className="text-sm leading-relaxed italic flex-1" style={{ color: 'var(--text-secondary)' }}>
                &ldquo;{activeQuote.text}&rdquo;
              </p>
              <button
                type="button"
                onClick={handleNextQuote}
                className="w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
                style={{
                  color: 'var(--text-muted)',
                  backgroundColor: 'var(--bg-surface-soft)',
                }}
                title="Another quote"
                aria-label="Show another motivational quote"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveSection('journal')}
              className="btn-primary w-full sm:w-auto"
            >
              <BookHeart className="w-4 h-4 shrink-0" />
              <span>Write Journal</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('reflection')}
              className="btn-secondary w-full sm:w-auto"
            >
              <MoonStar className="w-4 h-4 shrink-0" />
              <span>Daily Reflection</span>
            </button>
          </div>
        </div>
      </section>

      {/* Today's Summary */}
      <section className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setActiveSection('money')}
          className="surface-card p-4 sm:p-5 text-left cursor-pointer transition-all active:scale-[0.985] hover:border-[var(--accent-lavender)]"
        >
          <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
            Today&apos;s Income
          </p>
          <p className="text-xl sm:text-2xl font-semibold tracking-tight truncate" style={{ color: '#4d8b65' }}>
            {formatMoney(todayIncome, data.settings.currency)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('money')}
          className="surface-card p-4 sm:p-5 text-left cursor-pointer transition-all active:scale-[0.985] hover:border-[var(--accent-lavender)]"
        >
          <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
            Today&apos;s Expenses
          </p>
          <p
            className="text-xl sm:text-2xl font-semibold tracking-tight truncate"
            style={{ color: 'var(--accent-pink-strong)' }}
          >
            {formatMoney(todayExpenses, data.settings.currency)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('money')}
          className="col-span-2 sm:col-span-1 surface-card p-4 sm:p-5 text-left cursor-pointer transition-all active:scale-[0.985] hover:border-[var(--accent-lavender)]"
        >
          <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
            Remaining Balance
          </p>
          <p
            className="text-xl sm:text-2xl font-semibold tracking-tight truncate"
            style={{
              color: todayBalance >= 0 ? 'var(--text-primary)' : 'var(--accent-pink-strong)',
            }}
          >
            {formatMoney(todayBalance, data.settings.currency)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('journal')}
          className="surface-card p-4 sm:p-5 text-left cursor-pointer transition-all active:scale-[0.985] hover:border-[var(--accent-lavender)]"
        >
          <p className="text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>
            Journal Status
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            {todayJournalsCount > 0 ? (
              <>
                <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: '#4d8b65' }} />
                <span className="text-xs sm:text-sm font-semibold leading-snug">
                  {todayJournalsCount} {todayJournalsCount === 1 ? 'Entry' : 'Entries'} Written
                </span>
              </>
            ) : (
              <>
                <Clock className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
                <span className="text-xs sm:text-sm font-semibold leading-snug">Not Written Yet</span>
              </>
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('improvement')}
          className="surface-card p-4 sm:p-5 text-left cursor-pointer transition-all active:scale-[0.985] hover:border-[var(--accent-lavender)]"
        >
          <p className="text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>
            Improvement Status
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            {todayImprovementsCount > 0 ? (
              <>
                <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: '#4d8b65' }} />
                <span className="text-xs sm:text-sm font-semibold leading-snug">Growth Recorded</span>
              </>
            ) : (
              <>
                <Clock className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
                <span className="text-xs sm:text-sm font-semibold leading-snug">Not Logged Yet</span>
              </>
            )}
          </div>
        </button>
      </section>

      {/* Recent Journal Entries & Recent Life Lessons */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
        <div className="surface-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-2xl font-semibold">Recent Journal Entries</h2>
            <button
              type="button"
              onClick={() => setActiveSection('journal')}
              className="text-xs font-medium py-1 px-2 rounded-lg cursor-pointer hover:underline"
              style={{ color: 'var(--accent-lavender-strong)' }}
            >
              View all
            </button>
          </div>

          {recentJournals.length === 0 ? (
            <p className="text-sm py-3" style={{ color: 'var(--text-muted)' }}>
              No journal entries yet. Start writing whenever you are ready.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentJournals.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setActiveSection('journal')}
                  className="w-full text-left surface-soft p-3.5 cursor-pointer transition-transform active:scale-[0.99] hover:opacity-90"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                      {formatShortDate(entry.date)}
                    </span>
                    {entry.howWasDay && (
                      <span
                        className="text-[11px] px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: 'var(--bg-pink-soft)',
                          color: 'var(--accent-pink-strong)',
                        }}
                      >
                        {entry.howWasDay}
                      </span>
                    )}
                  </div>
                  <p className="text-sm line-clamp-2">
                    {entry.whatHappened ||
                      entry.bestMoment ||
                      entry.feelingRightNow ||
                      entry.otherThoughts ||
                      'Saved journal entry'}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-2xl font-semibold">Recent Life Lessons</h2>
            <button
              type="button"
              onClick={() => setActiveSection('lessons')}
              className="text-xs font-medium py-1 px-2 rounded-lg cursor-pointer hover:underline"
              style={{ color: 'var(--accent-lavender-strong)' }}
            >
              View all
            </button>
          </div>

          {recentLessons.length === 0 ? (
            <p className="text-sm py-3" style={{ color: 'var(--text-muted)' }}>
              No life lessons saved yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentLessons.map((lesson) => (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveSection('lessons')}
                  className="w-full text-left surface-soft p-3.5 cursor-pointer transition-transform active:scale-[0.99] hover:opacity-90"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                      {formatShortDate(lesson.date)}
                    </span>
                    {lesson.isFavorite && (
                      <Heart
                        className="w-3.5 h-3.5 fill-current"
                        style={{ color: 'var(--accent-pink-strong)' }}
                      />
                    )}
                  </div>
                  <p className="text-sm font-medium line-clamp-1">
                    {lesson.neverRepeat || lesson.lessonLearned || lesson.whatHappened}
                  </p>
                  {lesson.promiseToSelf && (
                    <p className="text-xs line-clamp-1 mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      Promise: {lesson.promiseToSelf}
                    </p>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
