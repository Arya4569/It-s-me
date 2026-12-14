import React, { useEffect, useMemo, useState } from 'react';
import {
  BookHeart,
  Search,
  Calendar,
  Edit3,
  Trash2,
  Maximize2,
  Minimize2,
  Check,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { JournalEntry } from '../../types';
import { formatFullDate, formatTimeStamp, getTodayISO } from '../../utils/date';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { EmptyState } from '../common/EmptyState';

const MOOD_OPTIONS = [
  'Peaceful',
  'Happy',
  'Grateful',
  'Productive',
  'Quiet',
  'Reflective',
  'Tired',
  'Heavy',
];

const DRAFT_KEY = 'itsme_journal_draft_v1';

interface JournalFormState {
  date: string;
  howWasDay: string;
  whatHappened: string;
  madeHappy: string;
  madeSad: string;
  thinkingAbout: string;
  feelingRightNow: string;
  bestMoment: string;
  otherThoughts: string;
}

const emptyForm = (date = getTodayISO()): JournalFormState => ({
  date,
  howWasDay: '',
  whatHappened: '',
  madeHappy: '',
  madeSad: '',
  thinkingAbout: '',
  feelingRightNow: '',
  bestMoment: '',
  otherThoughts: '',
});

export const JournalSection: React.FC = () => {
  const { data, saveJournal, deleteJournal, showToast } = useApp();

  const [form, setForm] = useState<JournalFormState>(() => {
    try {
      const savedDraft = localStorage.getItem(DRAFT_KEY);
      if (savedDraft) return { ...emptyForm(), ...JSON.parse(savedDraft) };
    } catch {
      // ignore
    }
    return emptyForm();
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [focusMode, setFocusMode] = useState<boolean>(false);
  const [showMorePrompts, setShowMorePrompts] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [deleteTarget, setDeleteTarget] = useState<JournalEntry | null>(null);
  const [autoSaveStatus, setAutoSaveStatus] = useState<string>('');
  const [formError, setFormError] = useState<string>('');

  useEffect(() => {
    const hasContent = Boolean(
      form.howWasDay.trim() ||
        form.whatHappened.trim() ||
        form.madeHappy.trim() ||
        form.madeSad.trim() ||
        form.thinkingAbout.trim() ||
        form.feelingRightNow.trim() ||
        form.bestMoment.trim() ||
        form.otherThoughts.trim()
    );

    if (!editingId) {
      if (!hasContent) {
        try {
          localStorage.removeItem(DRAFT_KEY);
        } catch {
          // ignore
        }
        setAutoSaveStatus((prev) => (prev === '' ? prev : ''));
        return;
      }

      const timer = setTimeout(() => {
        try {
          localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
          setAutoSaveStatus((prev) => (prev === 'Draft saved' ? prev : 'Draft saved'));
        } catch {
          // ignore
        }
      }, 250);
      return () => clearTimeout(timer);
    }

    if (!hasContent) return;
    const timer = setTimeout(() => {
      saveJournal(form, editingId);
      setAutoSaveStatus((prev) => (prev === 'Auto-saved' ? prev : 'Auto-saved'));
    }, 800);

    return () => clearTimeout(timer);
  }, [form, editingId, saveJournal]);

  const updateField = (field: keyof JournalFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formError) setFormError('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const hasContent = Boolean(
      form.howWasDay.trim() ||
        form.whatHappened.trim() ||
        form.madeHappy.trim() ||
        form.madeSad.trim() ||
        form.thinkingAbout.trim() ||
        form.feelingRightNow.trim() ||
        form.bestMoment.trim() ||
        form.otherThoughts.trim()
    );

    if (!form.date) {
      setFormError('Please select a date.');
      return;
    }

    if (!hasContent) {
      setFormError('Please write at least one thought before saving.');
      return;
    }

    saveJournal(form, editingId || undefined);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }

    showToast(editingId ? 'Journal entry updated.' : 'Journal entry saved.');
    setEditingId(null);
    setForm(emptyForm(form.date));
    setShowMorePrompts(false);
    setAutoSaveStatus('');
    setFocusMode(false);
  };

  const handleEdit = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setForm({
      date: entry.date,
      howWasDay: entry.howWasDay,
      whatHappened: entry.whatHappened,
      madeHappy: entry.madeHappy,
      madeSad: entry.madeSad,
      thinkingAbout: entry.thinkingAbout,
      feelingRightNow: entry.feelingRightNow,
      bestMoment: entry.bestMoment,
      otherThoughts: entry.otherThoughts,
    });
    const hasExtra = Boolean(
      entry.madeHappy ||
        entry.madeSad ||
        entry.thinkingAbout ||
        entry.feelingRightNow ||
        entry.bestMoment ||
        entry.otherThoughts
    );
    setShowMorePrompts(hasExtra);
    setFormError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm());
    setShowMorePrompts(false);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
    setAutoSaveStatus('');
    setFocusMode(false);
  };

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...data.journals]
      .filter((entry) => {
        if (dateFilter && entry.date !== dateFilter) return false;
        if (!q) return true;
        const haystack = [
          entry.date,
          entry.howWasDay,
          entry.whatHappened,
          entry.madeHappy,
          entry.madeSad,
          entry.thinkingAbout,
          entry.feelingRightNow,
          entry.bestMoment,
          entry.otherThoughts,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [data.journals, searchQuery, dateFilter]);

  return (
    <div className="space-y-6 animate-gentle">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold">
            My Daily Journal
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Write freely about your day. Multiple entries per day are supported.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFocusMode((f) => !f)}
          className="btn-secondary self-start"
        >
          {focusMode ? (
            <>
              <Minimize2 className="w-4 h-4" />
              <span>Standard View</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-4 h-4" />
              <span>Distraction-Free</span>
            </>
          )}
        </button>
      </div>

      {/* Writing Editor */}
      <form
        onSubmit={handleSave}
        className={`surface-card p-6 sm:p-8 space-y-5 transition-all ${
          focusMode ? 'max-w-3xl mx-auto' : ''
        }`}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <div className="flex items-center gap-3">
            <h2 className="font-serif-display text-2xl font-semibold">
              {editingId ? 'Edit Journal Entry' : 'Write About Today'}
            </h2>
            {autoSaveStatus && (
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                · {autoSaveStatus}
              </span>
            )}
          </div>

          <input
            id="journal-date"
            type="date"
            value={form.date}
            onChange={(e) => updateField('date', e.target.value)}
            className="input-field !w-auto !py-1.5 !px-3 text-sm"
            aria-label="Journal date"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium" htmlFor="howWasDay">
            How was my day?
          </label>
          <input
            id="howWasDay"
            list="journal-moods"
            type="text"
            value={form.howWasDay}
            onChange={(e) => updateField('howWasDay', e.target.value)}
            placeholder="e.g., Peaceful, Productive, Quiet, Heavy..."
            className="input-field"
          />
          <datalist id="journal-moods">
            {MOOD_OPTIONS.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium" htmlFor="whatHappened">
            What happened today?
          </label>
          <textarea
            id="whatHappened"
            rows={4}
            value={form.whatHappened}
            onChange={(e) => updateField('whatHappened', e.target.value)}
            placeholder="Write a quick note or full story about your day..."
            className="input-field resize-y"
          />
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowMorePrompts((s) => !s)}
            className="text-xs font-medium cursor-pointer hover:underline"
            style={{ color: 'var(--accent-lavender-strong)' }}
          >
            {showMorePrompts
              ? '− Hide optional prompts'
              : '+ Add more prompts (Happy, Sad, Thoughts, Feelings, Best Moment)'}
          </button>
        </div>

        {showMorePrompts && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium" htmlFor="madeHappy">
                What made me happy?
              </label>
              <textarea
                id="madeHappy"
                rows={2}
                value={form.madeHappy}
                onChange={(e) => updateField('madeHappy', e.target.value)}
                placeholder="Even a small peaceful moment counts..."
                className="input-field resize-y"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium" htmlFor="madeSad">
                What made me sad?
              </label>
              <textarea
                id="madeSad"
                rows={2}
                value={form.madeSad}
                onChange={(e) => updateField('madeSad', e.target.value)}
                placeholder="Anything weighing on you today..."
                className="input-field resize-y"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium" htmlFor="thinkingAbout">
                What am I thinking about?
              </label>
              <textarea
                id="thinkingAbout"
                rows={2}
                value={form.thinkingAbout}
                onChange={(e) => updateField('thinkingAbout', e.target.value)}
                placeholder="Thoughts on your mind..."
                className="input-field resize-y"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium" htmlFor="feelingRightNow">
                What am I feeling right now?
              </label>
              <textarea
                id="feelingRightNow"
                rows={2}
                value={form.feelingRightNow}
                onChange={(e) => updateField('feelingRightNow', e.target.value)}
                placeholder="Check in with yourself right now..."
                className="input-field resize-y"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium" htmlFor="bestMoment">
                What was the best moment of today?
              </label>
              <textarea
                id="bestMoment"
                rows={2}
                value={form.bestMoment}
                onChange={(e) => updateField('bestMoment', e.target.value)}
                placeholder="A moment worth remembering..."
                className="input-field resize-y"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium" htmlFor="otherThoughts">
                Any other thoughts?
              </label>
              <textarea
                id="otherThoughts"
                rows={2}
                value={form.otherThoughts}
                onChange={(e) => updateField('otherThoughts', e.target.value)}
                placeholder="Anything else you want to note..."
                className="input-field resize-y"
              />
            </div>
          </div>
        )}

        {formError && (
          <p className="text-sm" style={{ color: 'var(--accent-pink-strong)' }}>
            {formError}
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
            <span>{editingId ? 'Update Entry' : 'Save Entry'}</span>
          </button>
        </div>
      </form>

      {/* Previous Entries */}
      {!focusMode && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-serif-display text-2xl font-semibold">
              Previous Entries ({filteredEntries.length})
            </h2>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative">
                <Search
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--text-muted)' }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search journal entries..."
                  className="input-field !pl-9 !py-2 text-sm sm:w-64"
                />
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
                    aria-label="Filter journal entries by date"
                  />
                </div>
                {dateFilter && (
                  <button
                    type="button"
                    onClick={() => setDateFilter('')}
                    className="btn-secondary !py-2 !px-3 text-xs"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {filteredEntries.length === 0 ? (
            <EmptyState
              icon={BookHeart}
              title={
                data.journals.length === 0
                  ? 'No journal entries yet'
                  : 'No entries match your filter'
              }
              description={
                data.journals.length === 0
                  ? 'Write your first diary entry above.'
                  : 'Try clearing the search text or choosing a different date.'
              }
            />
          ) : (
            <div className="space-y-4">
              {filteredEntries.map((entry) => (
                <article key={entry.id} className="surface-card p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-serif-display text-xl font-semibold">
                          {formatFullDate(entry.date)}
                        </h3>
                        {entry.howWasDay && (
                          <span
                            className="text-xs px-2.5 py-0.5 rounded-full font-medium"
                            style={{
                              backgroundColor: 'var(--bg-pink-soft)',
                              color: 'var(--accent-pink-strong)',
                            }}
                          >
                            {entry.howWasDay}
                          </span>
                        )}
                      </div>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {formatTimeStamp(entry.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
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

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-sm leading-relaxed">
                    {entry.whatHappened && (
                      <div className="md:col-span-2 surface-soft p-4">
                        <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                          What happened today
                        </p>
                        <p className="whitespace-pre-wrap">{entry.whatHappened}</p>
                      </div>
                    )}
                    {entry.madeHappy && (
                      <div className="surface-soft p-3.5">
                        <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                          What made me happy
                        </p>
                        <p className="whitespace-pre-wrap">{entry.madeHappy}</p>
                      </div>
                    )}
                    {entry.madeSad && (
                      <div className="surface-soft p-3.5">
                        <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                          What made me sad
                        </p>
                        <p className="whitespace-pre-wrap">{entry.madeSad}</p>
                      </div>
                    )}
                    {entry.thinkingAbout && (
                      <div className="surface-soft p-3.5">
                        <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                          What I was thinking about
                        </p>
                        <p className="whitespace-pre-wrap">{entry.thinkingAbout}</p>
                      </div>
                    )}
                    {entry.feelingRightNow && (
                      <div className="surface-soft p-3.5">
                        <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                          How I felt
                        </p>
                        <p className="whitespace-pre-wrap">{entry.feelingRightNow}</p>
                      </div>
                    )}
                    {entry.bestMoment && (
                      <div className="surface-soft p-3.5">
                        <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                          Best moment of the day
                        </p>
                        <p className="whitespace-pre-wrap">{entry.bestMoment}</p>
                      </div>
                    )}
                    {entry.otherThoughts && (
                      <div className="surface-soft p-3.5">
                        <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                          Other thoughts
                        </p>
                        <p className="whitespace-pre-wrap">{entry.otherThoughts}</p>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Journal Entry"
        message="Are you sure you want to permanently remove this journal entry?"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteJournal(deleteTarget.id);
            if (editingId === deleteTarget.id) handleCancelEdit();
            showToast('Journal entry deleted.', 'info');
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};
