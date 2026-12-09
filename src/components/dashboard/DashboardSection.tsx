import React, { useState } from 'react';
import {
  RefreshCw,
  ArrowUpRight,
  BookHeart,
  Wallet,
  Sprout,
  MessageCircleHeart,
  ShieldAlert,
  MoonStar,
  CalendarDays,
  BellRing,
  Settings,
  CheckCircle2,
  Clock,
  Heart,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatFullDate, formatShortDate, getTodayISO } from '../../utils/date';
import { formatMoney } from '../../utils/currency';
import { computeMoneySummary } from '../../utils/calculations';
import { getQuoteForDate, MOTIVATIONAL_QUOTES } from '../../data/quotes';
import { SectionId } from '../../types';

export const DashboardSection: React.FC = () => {
  const { data, setActiveSection } = useApp();
  const today = getTodayISO();
  const defaultQuote = getQuoteForDate(today);
  const [quoteIdx, setQuoteIdx] = useState<number | null>(null);

  const activeQuote =
    quoteIdx === null ? defaultQuote : MOTIVATIONAL_QUOTES[quoteIdx % MOTIVATIONAL_QUOTES.length];

  const moneySummary = computeMoneySummary(data.transactions, today);
  const todayIncome = moneySummary.dayIncome;
  const todayExpenses = moneySummary.dayExpenses;
  const todayBalance = moneySummary.dayBalance;

  const todayJournals = data.journals.filter((j) => j.date === today);
  const todayImprovements = data.improvements.filter((i) => i.date === today);

  const recentJournals = [...data.journals]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);

  const recentLessons = [...data.lifeLessons]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);

  const pendingRemindersCount = data.reminders.filter((r) => !r.completed).length;

  const quickNavCards: {
    id: SectionId;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  }[] = [
    {
      id: 'journal',
      title: 'My Daily Journal',
      subtitle: 'Write about your day and feelings',
      icon: BookHeart,
    },
    {
      id: 'money',
      title: 'Money Tracker',
      subtitle: 'Track income and expenses',
      icon: Wallet,
    },
    {
      id: 'improvement',
      title: 'My Self Improvement',
      subtitle: 'Record daily learning and habits',
      icon: Sprout,
    },
    {
      id: 'people',
      title: 'People & Their Words',
      subtitle: 'Remember conversations and lessons',
      icon: MessageCircleHeart,
    },
    {
      id: 'lessons',
      title: 'Things I Will Never Repeat',
      subtitle: 'Life lessons and promises to self',
      icon: ShieldAlert,
    },
    {
      id: 'reflection',
      title: 'Daily Reflection',
      subtitle: 'End-of-day check-in before sleep',
      icon: MoonStar,
    },
    {
      id: 'calendar',
      title: 'Calendar & History',
      subtitle: 'Revisit any past date',
      icon: CalendarDays,
    },
    {
      id: 'reminders',
      title: 'My Reminders',
      subtitle:
        pendingRemindersCount > 0
          ? `${pendingRemindersCount} pending reminder${pendingRemindersCount > 1 ? 's' : ''}`
          : 'Personal reminders and goals',
      icon: BellRing,
    },
    {
      id: 'settings',
      title: 'Settings',
      subtitle: 'Theme, currency, privacy lock, backup',
      icon: Settings,
    },
  ];

  const handleNextQuote = () => {
    setQuoteIdx((curr) => {
      if (curr === null) {
        const idx = MOTIVATIONAL_QUOTES.findIndex((q) => q.text === defaultQuote.text);
        return (idx >= 0 ? idx : 0) + 1;
      }
      return curr + 1;
    });
  };

  return (
    <div className="space-y-8 animate-gentle">
      {/* Welcome Header */}
      <section className="surface-card p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium tracking-wide uppercase" style={{ color: 'var(--text-muted)' }}>
              {formatFullDate(today)}
            </p>
            <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold tracking-tight">
              Welcome to your little world ♡
            </h1>
            <div className="pt-1 flex items-center gap-2">
              <p className="text-sm leading-relaxed italic" style={{ color: 'var(--text-secondary)' }}>
                &ldquo;{activeQuote.text}&rdquo;
              </p>
              <button
                type="button"
                onClick={handleNextQuote}
                className="p-1.5 rounded-lg shrink-0 cursor-pointer transition-opacity hover:opacity-75"
                style={{ color: 'var(--text-muted)' }}
                title="Another quote"
                aria-label="Show another motivational quote"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveSection('journal')}
              className="btn-primary"
            >
              <BookHeart className="w-4 h-4" />
              <span>Write Journal</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('reflection')}
              className="btn-secondary"
            >
              <MoonStar className="w-4 h-4" />
              <span>Daily Reflection</span>
            </button>
          </div>
        </div>
      </section>

      {/* Today's Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <div
          onClick={() => setActiveSection('money')}
          className="surface-card p-5 cursor-pointer transition-colors hover:border-[var(--accent-lavender)]"
        >
          <p className="text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>
            Today&apos;s Income
          </p>
          <p className="text-2xl font-semibold tracking-tight" style={{ color: '#4d8b65' }}>
            {formatMoney(todayIncome, data.settings.currency)}
          </p>
        </div>

        <div
          onClick={() => setActiveSection('money')}
          className="surface-card p-5 cursor-pointer transition-colors hover:border-[var(--accent-lavender)]"
        >
          <p className="text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>
            Today&apos;s Expenses
          </p>
          <p
            className="text-2xl font-semibold tracking-tight"
            style={{ color: 'var(--accent-pink-strong)' }}
          >
            {formatMoney(todayExpenses, data.settings.currency)}
          </p>
        </div>

        <div
          onClick={() => setActiveSection('money')}
          className="surface-card p-5 cursor-pointer transition-colors hover:border-[var(--accent-lavender)]"
        >
          <p className="text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>
            Remaining Balance
          </p>
          <p
            className="text-2xl font-semibold tracking-tight"
            style={{
              color: todayBalance >= 0 ? 'var(--text-primary)' : 'var(--accent-pink-strong)',
            }}
          >
            {formatMoney(todayBalance, data.settings.currency)}
          </p>
        </div>

        <div
          onClick={() => setActiveSection('journal')}
          className="surface-card p-5 cursor-pointer transition-colors hover:border-[var(--accent-lavender)]"
        >
          <p className="text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>
            Journal Status
          </p>
          <div className="flex items-center gap-2 mt-1">
            {todayJournals.length > 0 ? (
              <>
                <CheckCircle2 className="w-4.5 h-4.5 shrink-0" style={{ color: '#4d8b65' }} />
                <span className="text-sm font-semibold">
                  {todayJournals.length} {todayJournals.length === 1 ? 'Entry' : 'Entries'} Written
                </span>
              </>
            ) : (
              <>
                <Clock className="w-4.5 h-4.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                <span className="text-sm font-semibold">Not Written Yet</span>
              </>
            )}
          </div>
        </div>

        <div
          onClick={() => setActiveSection('improvement')}
          className="surface-card p-5 cursor-pointer transition-colors hover:border-[var(--accent-lavender)]"
        >
          <p className="text-xs font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>
            Improvement Status
          </p>
          <div className="flex items-center gap-2 mt-1">
            {todayImprovements.length > 0 ? (
              <>
                <CheckCircle2 className="w-4.5 h-4.5 shrink-0" style={{ color: '#4d8b65' }} />
                <span className="text-sm font-semibold">Growth Recorded</span>
              </>
            ) : (
              <>
                <Clock className="w-4.5 h-4.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                <span className="text-sm font-semibold">Not Logged Yet</span>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Navigation Cards */}
      <section className="space-y-3">
        <h2 className="font-serif-display text-2xl font-semibold">Sections</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {quickNavCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setActiveSection(card.id)}
                className="surface-card px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors hover:border-[var(--accent-lavender)] group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--bg-surface-soft)' }}
                  >
                    <Icon className="w-4 h-4" style={{ color: 'var(--accent-lavender-strong)' }} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium truncate">{card.title}</h3>
                    <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                      {card.subtitle}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  className="w-4 h-4 shrink-0 opacity-50 group-hover:opacity-100 transition-opacity"
                  style={{ color: 'var(--text-muted)' }}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Journal Entries & Recent Life Lessons */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-2xl font-semibold">Recent Journal Entries</h2>
            <button
              type="button"
              onClick={() => setActiveSection('journal')}
              className="text-xs font-medium cursor-pointer hover:underline"
              style={{ color: 'var(--accent-lavender-strong)' }}
            >
              View all
            </button>
          </div>

          {recentJournals.length === 0 ? (
            <p className="text-sm py-4" style={{ color: 'var(--text-muted)' }}>
              No journal entries yet. Start writing whenever you are ready.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentJournals.map((entry) => (
                <div
                  key={entry.id}
                  onClick={() => setActiveSection('journal')}
                  className="surface-soft p-3.5 cursor-pointer transition-opacity hover:opacity-85"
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
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-2xl font-semibold">Recent Life Lessons</h2>
            <button
              type="button"
              onClick={() => setActiveSection('lessons')}
              className="text-xs font-medium cursor-pointer hover:underline"
              style={{ color: 'var(--accent-lavender-strong)' }}
            >
              View all
            </button>
          </div>

          {recentLessons.length === 0 ? (
            <p className="text-sm py-4" style={{ color: 'var(--text-muted)' }}>
              No life lessons saved yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentLessons.map((lesson) => (
                <div
                  key={lesson.id}
                  onClick={() => setActiveSection('lessons')}
                  className="surface-soft p-3.5 cursor-pointer transition-opacity hover:opacity-85"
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
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
