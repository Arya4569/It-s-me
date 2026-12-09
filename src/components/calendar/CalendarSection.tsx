import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  BookHeart,
  Wallet,
  Sprout,
  MessageCircleHeart,
  ShieldAlert,
  MoonStar,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatFullDate, getCalendarGrid, getTodayISO, parseLocalISODate } from '../../utils/date';
import { formatMoney } from '../../utils/currency';
import { computeMoneySummary } from '../../utils/calculations';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarSection: React.FC = () => {
  const { data, calendarDate, setCalendarDate, setActiveSection } = useApp();
  const today = getTodayISO();

  const initialParsed = parseLocalISODate(calendarDate || today);
  const [viewYear, setViewYear] = useState<number>(initialParsed.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(initialParsed.getMonth());

  const grid = useMemo(() => getCalendarGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  // Set of dates that have any activity
  const datesWithActivity = useMemo(() => {
    const set = new Set<string>();
    data.journals.forEach((j) => set.add(j.date));
    data.transactions.forEach((t) => set.add(t.date));
    data.improvements.forEach((i) => set.add(i.date));
    data.peopleNotes.forEach((p) => set.add(p.date));
    data.lifeLessons.forEach((l) => set.add(l.date));
    data.learnedFromPeople.forEach((l) => set.add(l.date));
    data.reflections.forEach((r) => set.add(r.date));
    return set;
  }, [data]);

  const selectedRecords = useMemo(() => {
    const journals = data.journals.filter((j) => j.date === calendarDate);
    const transactions = data.transactions.filter((t) => t.date === calendarDate);
    const improvements = data.improvements.filter((i) => i.date === calendarDate);
    const peopleNotes = data.peopleNotes.filter((p) => p.date === calendarDate);
    const lifeLessons = data.lifeLessons.filter((l) => l.date === calendarDate);
    const learnedFromPeople = data.learnedFromPeople.filter((l) => l.date === calendarDate);
    const reflections = data.reflections.filter((r) => r.date === calendarDate);

    const money = computeMoneySummary(transactions, calendarDate);
    const dayIncome = money.dayIncome;
    const dayExpense = money.dayExpenses;

    const totalCount =
      journals.length +
      transactions.length +
      improvements.length +
      peopleNotes.length +
      lifeLessons.length +
      learnedFromPeople.length +
      reflections.length;

    return {
      journals,
      transactions,
      improvements,
      peopleNotes,
      lifeLessons,
      learnedFromPeople,
      reflections,
      dayIncome,
      dayExpense,
      totalCount,
    };
  }, [data, calendarDate]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToToday = () => {
    const now = parseLocalISODate(today);
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setCalendarDate(today);
  };

  const handleJumpDate = (nextISO: string) => {
    if (!nextISO) return;
    setCalendarDate(nextISO);
    const parsed = parseLocalISODate(nextISO);
    setViewYear(parsed.getFullYear());
    setViewMonth(parsed.getMonth());
  };

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-6 animate-gentle">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold">
            Calendar &amp; My Past Days
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Select any date to revisit your journal entries, finances, growth, conversations, and reflections.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={calendarDate}
            onChange={(e) => handleJumpDate(e.target.value)}
            className="input-field !w-auto !py-2 text-sm"
            aria-label="Jump to date"
          />
          <button type="button" onClick={goToToday} className="btn-secondary !py-2">
            Today
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Calendar Card */}
        <section className="xl:col-span-5 surface-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-2xl font-semibold">{monthTitle}</h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrevMonth}
                className="p-2 rounded-xl cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface-soft)' }}
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                className="p-2 rounded-xl cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface-soft)' }}
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="py-1.5 text-xs font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                {wd}
              </div>
            ))}

            {grid.map((cell) => {
              const isSelected = cell.dateISO === calendarDate;
              const isToday = cell.dateISO === today;
              const hasRecords = datesWithActivity.has(cell.dateISO);

              return (
                <button
                  key={cell.dateISO}
                  type="button"
                  onClick={() => handleJumpDate(cell.dateISO)}
                  className="relative h-10 rounded-xl text-sm flex flex-col items-center justify-center transition-all cursor-pointer"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--bg-lavender-soft)'
                      : isToday
                      ? 'var(--bg-pink-soft)'
                      : 'transparent',
                    color: isSelected
                      ? 'var(--accent-lavender-strong)'
                      : cell.inCurrentMonth
                      ? 'var(--text-primary)'
                      : 'var(--text-muted)',
                    fontWeight: isSelected || isToday ? 600 : 400,
                    border: isSelected
                      ? '1px solid var(--accent-lavender)'
                      : '1px solid transparent',
                  }}
                >
                  <span>{cell.day}</span>
                  {hasRecords && (
                    <span
                      className="w-1.5 h-1.5 rounded-full mt-0.5"
                      style={{
                        backgroundColor: isSelected
                          ? 'var(--accent-lavender-strong)'
                          : 'var(--accent-pink-strong)',
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div
            className="pt-3 border-t flex items-center gap-4 text-xs"
            style={{ borderColor: 'var(--border-soft)', color: 'var(--text-muted)' }}
          >
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: 'var(--accent-pink-strong)' }}
              />
              <span>Day has saved records</span>
            </span>
          </div>
        </section>

        {/* Selected Day Records */}
        <section className="xl:col-span-7 space-y-4">
          <div className="surface-card p-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Selected Date
              </p>
              <h2 className="font-serif-display text-2xl font-semibold">
                {formatFullDate(calendarDate)}
              </h2>
            </div>
            <span
              className="px-3 py-1 rounded-full text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-surface-soft)',
                color: 'var(--text-secondary)',
              }}
            >
              {selectedRecords.totalCount} saved item{selectedRecords.totalCount === 1 ? '' : 's'}
            </span>
          </div>

          {selectedRecords.totalCount === 0 ? (
            <div className="surface-card p-8 text-center space-y-3">
              <CalendarDays
                className="w-9 h-9 mx-auto"
                style={{ color: 'var(--accent-lavender-strong)' }}
              />
              <h3 className="text-base font-semibold">Nothing recorded for this date</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                You can write a journal entry, add transactions, or save a reflection for any date.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Journal entries */}
              {selectedRecords.journals.length > 0 && (
                <div className="surface-card p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BookHeart className="w-4.5 h-4.5" style={{ color: 'var(--accent-pink-strong)' }} />
                      <h3 className="font-semibold text-sm">
                        Journal Entries ({selectedRecords.journals.length})
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSection('journal')}
                      className="text-xs font-medium cursor-pointer hover:underline"
                      style={{ color: 'var(--accent-lavender-strong)' }}
                    >
                      Open Journal
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {selectedRecords.journals.map((j) => (
                      <div key={j.id} className="surface-soft p-3.5 text-sm space-y-1">
                        {j.howWasDay && (
                          <p className="text-xs font-semibold" style={{ color: 'var(--accent-pink-strong)' }}>
                            Day mood: {j.howWasDay}
                          </p>
                        )}
                        {j.whatHappened && <p className="whitespace-pre-wrap">{j.whatHappened}</p>}
                        {j.bestMoment && (
                          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                            Best moment: {j.bestMoment}
                          </p>
                        )}
                        {j.feelingRightNow && (
                          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                            Feeling: {j.feelingRightNow}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Money */}
              {selectedRecords.transactions.length > 0 && (
                <div className="surface-card p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Wallet className="w-4.5 h-4.5" style={{ color: '#4d8b65' }} />
                      <h3 className="font-semibold text-sm">
                        Income &amp; Expenses ({selectedRecords.transactions.length})
                      </h3>
                    </div>
                    <div className="text-xs flex items-center gap-3">
                      <span style={{ color: '#4d8b65' }}>
                        +{formatMoney(selectedRecords.dayIncome, data.settings.currency)}
                      </span>
                      <span style={{ color: 'var(--accent-pink-strong)' }}>
                        −{formatMoney(selectedRecords.dayExpense, data.settings.currency)}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {selectedRecords.transactions.map((tx) => (
                      <div
                        key={tx.id}
                        className="surface-soft px-3.5 py-2.5 flex items-center justify-between text-sm"
                      >
                        <div>
                          <span className="font-medium">{tx.categoryOrSource}</span>
                          {tx.description && (
                            <span className="text-xs ml-2" style={{ color: 'var(--text-secondary)' }}>
                              — {tx.description}
                            </span>
                          )}
                        </div>
                        <span
                          className="font-semibold"
                          style={{
                            color: tx.type === 'income' ? '#4d8b65' : 'var(--accent-pink-strong)',
                          }}
                        >
                          {tx.type === 'income' ? '+' : '−'}
                          {formatMoney(tx.amount, data.settings.currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Self Improvement */}
              {selectedRecords.improvements.length > 0 && (
                <div className="surface-card p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sprout
                        className="w-4.5 h-4.5"
                        style={{ color: 'var(--accent-lavender-strong)' }}
                      />
                      <h3 className="font-semibold text-sm">Self-Improvement Activities</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSection('improvement')}
                      className="text-xs font-medium cursor-pointer hover:underline"
                      style={{ color: 'var(--accent-lavender-strong)' }}
                    >
                      Open Growth
                    </button>
                  </div>
                  {selectedRecords.improvements.map((imp) => (
                    <div key={imp.id} className="surface-soft p-3.5 text-sm space-y-1.5">
                      {imp.learnedToday && <p><strong>Learned:</strong> {imp.learnedToday}</p>}
                      {imp.studyTime && <p><strong>Study time:</strong> {imp.studyTime}</p>}
                      {imp.skillPracticed && <p><strong>Skill practiced:</strong> {imp.skillPracticed}</p>}
                      {imp.careerAction && <p><strong>Career:</strong> {imp.careerAction}</p>}
                      {imp.goodHabit && <p><strong>Good habit:</strong> {imp.goodHabit}</p>}
                      {imp.improveTomorrow && (
                        <p><strong>Tomorrow&apos;s goal:</strong> {imp.improveTomorrow}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* People & Their Words */}
              {selectedRecords.peopleNotes.length > 0 && (
                <div className="surface-card p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <MessageCircleHeart
                      className="w-4.5 h-4.5"
                      style={{ color: 'var(--accent-pink-strong)' }}
                    />
                    <h3 className="font-semibold text-sm">People &amp; Their Words</h3>
                  </div>
                  {selectedRecords.peopleNotes.map((p) => (
                    <div key={p.id} className="surface-soft p-3.5 text-sm space-y-1">
                      <p className="font-semibold">
                        {p.personName}{' '}
                        <span className="text-xs font-normal capitalize" style={{ color: 'var(--text-muted)' }}>
                          ({p.sentiment})
                        </span>
                      </p>
                      {p.whatTheySaid && <p className="italic">&ldquo;{p.whatTheySaid}&rdquo;</p>}
                      {p.lessonLearned && (
                        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          Lesson: {p.lessonLearned}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Life Lessons */}
              {(selectedRecords.lifeLessons.length > 0 ||
                selectedRecords.learnedFromPeople.length > 0) && (
                <div className="surface-card p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <ShieldAlert
                      className="w-4.5 h-4.5"
                      style={{ color: 'var(--accent-lavender-strong)' }}
                    />
                    <h3 className="font-semibold text-sm">Life Lessons</h3>
                  </div>
                  {selectedRecords.lifeLessons.map((l) => (
                    <div key={l.id} className="surface-soft p-3.5 text-sm space-y-1">
                      {l.neverRepeat && <p><strong>Never repeat:</strong> {l.neverRepeat}</p>}
                      {l.lessonLearned && <p><strong>Lesson:</strong> {l.lessonLearned}</p>}
                      {l.promiseToSelf && <p><strong>Promise:</strong> {l.promiseToSelf}</p>}
                    </div>
                  ))}
                  {selectedRecords.learnedFromPeople.map((item) => (
                    <div key={item.id} className="surface-soft p-3.5 text-sm space-y-1">
                      <p className="font-medium">{item.personOrContext}</p>
                      {item.lesson && <p>{item.lesson}</p>}
                    </div>
                  ))}
                </div>
              )}

              {/* Daily Reflections */}
              {selectedRecords.reflections.length > 0 && (
                <div className="surface-card p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <MoonStar
                      className="w-4.5 h-4.5"
                      style={{ color: 'var(--accent-lavender-strong)' }}
                    />
                    <h3 className="font-semibold text-sm">Daily Reflection</h3>
                  </div>
                  {selectedRecords.reflections.map((r) => (
                    <div key={r.id} className="surface-soft p-3.5 text-sm space-y-1.5">
                      {r.wasGoodDay && <p><strong>Day rating:</strong> {r.wasGoodDay}</p>}
                      {r.bestThing && <p><strong>Best thing:</strong> {r.bestThing}</p>}
                      {r.gratefulFor && <p><strong>Grateful for:</strong> {r.gratefulFor}</p>}
                      {r.betterTomorrow && (
                        <p><strong>Better tomorrow:</strong> {r.betterTomorrow}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
