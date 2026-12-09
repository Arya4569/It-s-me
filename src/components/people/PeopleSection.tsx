import React, { useMemo, useState } from 'react';
import {
  MessageCircleHeart,
  Search,
  Calendar,
  Edit3,
  Trash2,
  Check,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PeopleNote, Sentiment } from '../../types';
import { formatFullDate, formatTimeStamp, getTodayISO } from '../../utils/date';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { EmptyState } from '../common/EmptyState';

interface PeopleFormState {
  date: string;
  personName: string;
  whatTheySaid: string;
  whatHappened: string;
  howIFelt: string;
  sentiment: Sentiment;
  understood: string;
  lessonLearned: string;
}

const emptyPeopleForm = (date = getTodayISO()): PeopleFormState => ({
  date,
  personName: '',
  whatTheySaid: '',
  whatHappened: '',
  howIFelt: '',
  sentiment: 'neutral',
  understood: '',
  lessonLearned: '',
});

const SENTIMENT_STYLE: Record<Sentiment, { label: string; bg: string; color: string }> = {
  positive: { label: 'Positive', bg: 'var(--bg-sage-soft)', color: '#4d8b65' },
  neutral: {
    label: 'Neutral',
    bg: 'var(--bg-lavender-soft)',
    color: 'var(--accent-lavender-strong)',
  },
  negative: {
    label: 'Negative',
    bg: 'var(--bg-pink-soft)',
    color: 'var(--accent-pink-strong)',
  },
};

export const PeopleSection: React.FC = () => {
  const { data, savePeopleNote, deletePeopleNote, showToast } = useApp();
  const today = getTodayISO();

  const [form, setForm] = useState<PeopleFormState>(() => emptyPeopleForm(today));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showContextFields, setShowContextFields] = useState<boolean>(false);
  const [nameSearch, setNameSearch] = useState<string>('');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [deleteTarget, setDeleteTarget] = useState<PeopleNote | null>(null);
  const [error, setError] = useState<string>('');

  const updateField = <K extends keyof PeopleFormState>(key: K, value: PeopleFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.personName.trim()) {
      setError("Please enter the person's name.");
      return;
    }
    if (!form.date) {
      setError('Please select a date.');
      return;
    }
    const hasDetails = Boolean(
      form.whatTheySaid.trim() ||
        form.whatHappened.trim() ||
        form.howIFelt.trim() ||
        form.understood.trim() ||
        form.lessonLearned.trim()
    );
    if (!hasDetails) {
      setError('Please write what they said, what happened, or what you learned.');
      return;
    }

    savePeopleNote(
      {
        ...form,
        personName: form.personName.trim(),
      },
      editingId || undefined
    );
    showToast(editingId ? 'Conversation record updated.' : 'Conversation saved privately.');
    setEditingId(null);
    setForm(emptyPeopleForm(today));
    setShowContextFields(false);
  };

  const handleEdit = (note: PeopleNote) => {
    setEditingId(note.id);
    setForm({
      date: note.date,
      personName: note.personName,
      whatTheySaid: note.whatTheySaid,
      whatHappened: note.whatHappened,
      howIFelt: note.howIFelt,
      sentiment: note.sentiment,
      understood: note.understood,
      lessonLearned: note.lessonLearned,
    });
    setShowContextFields(Boolean(note.whatHappened || note.howIFelt || note.understood));
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(emptyPeopleForm(today));
    setShowContextFields(false);
    setError('');
  };

  const filteredNotes = useMemo(() => {
    const q = nameSearch.trim().toLowerCase();
    return [...data.peopleNotes]
      .filter((note) => {
        if (dateFilter && note.date !== dateFilter) return false;
        if (!q) return true;
        return (
          note.personName.toLowerCase().includes(q) ||
          note.whatTheySaid.toLowerCase().includes(q) ||
          note.lessonLearned.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [data.peopleNotes, nameSearch, dateFilter]);

  return (
    <div className="space-y-6 animate-gentle">
      {/* Header */}
      <div>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold">
          People &amp; Their Words
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Remember what people said to you, how it made you feel, and what you learned from their behavior.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="surface-card p-6 sm:p-8 space-y-5">
        <div
          className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <h2 className="font-serif-display text-2xl font-semibold">
            {editingId ? 'Edit Conversation Record' : 'Record a Conversation'}
          </h2>
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }} htmlFor="people-date">
              Date:
            </label>
            <input
              id="people-date"
              type="date"
              value={form.date}
              onChange={(e) => updateField('date', e.target.value)}
              className="input-field !w-auto !py-1.5 !px-3 text-sm"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium" htmlFor="personName">
              Person&apos;s Name
            </label>
            <input
              id="personName"
              type="text"
              value={form.personName}
              onChange={(e) => updateField('personName', e.target.value)}
              placeholder="Who spoke with you?"
              className="input-field"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium">
              Was it positive, negative, or neutral?
            </label>
            <div className="flex items-center gap-2 pt-0.5">
              {(['positive', 'neutral', 'negative'] as Sentiment[]).map((opt) => {
                const active = form.sentiment === opt;
                const meta = SENTIMENT_STYLE[opt];
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => updateField('sentiment', opt)}
                    className="flex-1 py-2.5 px-3 rounded-xl text-sm font-medium transition-all cursor-pointer"
                    style={{
                      backgroundColor: active ? meta.bg : 'var(--bg-surface-soft)',
                      color: active ? meta.color : 'var(--text-secondary)',
                      border: `1px solid ${active ? meta.color : 'var(--border-soft)'}`,
                    }}
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium" htmlFor="whatTheySaid">
              What did they say?
            </label>
            <textarea
              id="whatTheySaid"
              rows={2}
              value={form.whatTheySaid}
              onChange={(e) => updateField('whatTheySaid', e.target.value)}
              placeholder="Write their words or main message..."
              className="input-field resize-y"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium" htmlFor="peopleLesson">
              What lesson did I learn?
            </label>
            <textarea
              id="peopleLesson"
              rows={2}
              value={form.lessonLearned}
              onChange={(e) => updateField('lessonLearned', e.target.value)}
              placeholder="What will you remember or carry forward?"
              className="input-field resize-y"
            />
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowContextFields((s) => !s)}
            className="text-xs font-medium cursor-pointer hover:underline"
            style={{ color: 'var(--accent-lavender-strong)' }}
          >
            {showContextFields
              ? '− Hide optional context'
              : '+ Add more details (What happened, How I felt, What I understood)'}
          </button>
        </div>

        {showContextFields && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium" htmlFor="peopleWhatHappened">
                What happened?
              </label>
              <textarea
                id="peopleWhatHappened"
                rows={2}
                value={form.whatHappened}
                onChange={(e) => updateField('whatHappened', e.target.value)}
                placeholder="Situation or context..."
                className="input-field resize-y"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium" htmlFor="howIFelt">
                How did I feel?
              </label>
              <textarea
                id="howIFelt"
                rows={2}
                value={form.howIFelt}
                onChange={(e) => updateField('howIFelt', e.target.value)}
                placeholder="Calm, hurt, valued, inspired..."
                className="input-field resize-y"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium" htmlFor="understood">
                What did I understand?
              </label>
              <textarea
                id="understood"
                rows={2}
                value={form.understood}
                onChange={(e) => updateField('understood', e.target.value)}
                placeholder="What became clearer afterward?"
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

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          {editingId && (
            <button type="button" onClick={handleCancelEdit} className="btn-secondary">
              <X className="w-4 h-4" />
              <span>Cancel Edit</span>
            </button>
          )}
          <button type="submit" className="btn-primary">
            <Check className="w-4 h-4" />
            <span>{editingId ? 'Update Conversation' : 'Save Conversation'}</span>
          </button>
        </div>
      </form>

      {/* Previous Records */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-serif-display text-2xl font-semibold">
            Saved Conversations ({filteredNotes.length})
          </h2>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative">
              <Search
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                type="text"
                value={nameSearch}
                onChange={(e) => setNameSearch(e.target.value)}
                placeholder="Search by person's name..."
                className="input-field !pl-9 !py-2 text-sm sm:w-60"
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
                  aria-label="Filter conversations by date"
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

        {filteredNotes.length === 0 ? (
          <EmptyState
            icon={MessageCircleHeart}
            title={
              data.peopleNotes.length === 0
                ? 'No conversations saved yet'
                : 'No records match your search'
            }
            description={
              data.peopleNotes.length === 0
                ? 'Save meaningful, painful, or inspiring words people shared with you. Multiple entries per day are welcome.'
                : "Try searching another person's name or clearing the date filter."
            }
          />
        ) : (
          <div className="space-y-4">
            {filteredNotes.map((note) => {
              const badge = SENTIMENT_STYLE[note.sentiment];
              return (
                <article key={note.id} className="surface-card p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-serif-display text-2xl font-semibold">
                          {note.personName}
                        </h3>
                        <span
                          className="text-xs px-2.5 py-0.5 rounded-full font-medium"
                          style={{ backgroundColor: badge.bg, color: badge.color }}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {formatFullDate(note.date)} · {formatTimeStamp(note.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(note)}
                        className="btn-secondary !py-1.5 !px-3 text-xs"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(note)}
                        className="btn-secondary !py-1.5 !px-3 text-xs"
                        style={{ color: 'var(--accent-pink-strong)' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>

                  {note.whatTheySaid && (
                    <blockquote
                      className="surface-soft p-4 italic text-sm border-l-4"
                      style={{ borderLeftColor: 'var(--accent-lavender)' }}
                    >
                      &ldquo;{note.whatTheySaid}&rdquo;
                    </blockquote>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-sm">
                    {note.whatHappened && (
                      <div className="surface-soft p-3.5">
                        <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                          What happened
                        </p>
                        <p className="whitespace-pre-wrap">{note.whatHappened}</p>
                      </div>
                    )}
                    {note.howIFelt && (
                      <div className="surface-soft p-3.5">
                        <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                          How I felt
                        </p>
                        <p className="whitespace-pre-wrap">{note.howIFelt}</p>
                      </div>
                    )}
                    {note.understood && (
                      <div className="surface-soft p-3.5">
                        <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                          What I understood
                        </p>
                        <p className="whitespace-pre-wrap">{note.understood}</p>
                      </div>
                    )}
                    {note.lessonLearned && (
                      <div className="surface-soft p-3.5">
                        <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                          Lesson I learned
                        </p>
                        <p className="whitespace-pre-wrap">{note.lessonLearned}</p>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Conversation Record"
        message="Are you sure you want to remove this record from People & Their Words?"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deletePeopleNote(deleteTarget.id);
            if (editingId === deleteTarget.id) handleCancelEdit();
            showToast('Conversation record deleted.', 'info');
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};
