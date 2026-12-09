import React, { useMemo, useState } from 'react';
import { BellRing, CheckCircle2, Circle, Edit3, Trash2, Plus, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ReminderItem } from '../../types';
import { formatShortDate, getTodayISO } from '../../utils/date';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { EmptyState } from '../common/EmptyState';

const STARTER_SUGGESTIONS = [
  'Study DBMS',
  'Practice Python',
  'Work on my career',
  'Save money',
  'Read something useful',
  'Complete daily goals',
];

export const RemindersSection: React.FC = () => {
  const { data, saveReminder, toggleReminder, deleteReminder, showToast } = useApp();
  const today = getTodayISO();

  const [title, setTitle] = useState<string>('');
  const [date, setDate] = useState<string>(today);
  const [note, setNote] = useState<string>('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [deleteTarget, setDeleteTarget] = useState<ReminderItem | null>(null);
  const [error, setError] = useState<string>('');

  const resetForm = () => {
    setTitle('');
    setDate(today);
    setNote('');
    setEditingId(null);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a reminder.');
      return;
    }
    if (!date) {
      setError('Please pick a reminder date.');
      return;
    }

    const existing = editingId ? data.reminders.find((r) => r.id === editingId) : undefined;
    saveReminder(
      {
        title: title.trim(),
        date,
        note: note.trim(),
        completed: existing ? existing.completed : false,
      },
      editingId || undefined
    );

    showToast(editingId ? 'Reminder updated.' : 'Personal reminder added.');
    resetForm();
  };

  const handleEdit = (item: ReminderItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDate(item.date);
    setNote(item.note);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredReminders = useMemo(() => {
    return [...data.reminders]
      .filter((r) => {
        if (statusFilter === 'active') return !r.completed;
        if (statusFilter === 'completed') return r.completed;
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.date.localeCompare(b.date) || b.createdAt.localeCompare(a.createdAt);
      });
  }, [data.reminders, statusFilter]);

  return (
    <div className="space-y-6 animate-gentle">
      {/* Header */}
      <div>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold">
          My Personal Reminders
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Gentle reminders for the things that matter to your growth and peace of mind.
        </p>
      </div>

      {/* Add / Edit Reminder Form */}
      <form onSubmit={handleSubmit} className="surface-card p-6 space-y-4">
        <h2 className="font-serif-display text-2xl font-semibold">
          {editingId ? 'Edit Reminder' : 'Add a Personal Reminder'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 space-y-1.5">
            <label className="block text-sm font-medium" htmlFor="rem-title">
              Reminder
            </label>
            <input
              id="rem-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Study DBMS, Practice Python, Work on my career, Save money..."
              list="reminder-ideas"
              className="input-field"
              required
            />
            <datalist id="reminder-ideas">
              {STARTER_SUGGESTIONS.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium" htmlFor="rem-date">
              Reminder Date
            </label>
            <input
              id="rem-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input-field"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium" htmlFor="rem-note">
            Note (optional)
          </label>
          <input
            id="rem-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Any helpful detail..."
            className="input-field"
          />
        </div>

        {error && (
          <p className="text-sm" style={{ color: 'var(--accent-pink-strong)' }}>
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          {editingId && (
            <button type="button" onClick={resetForm} className="btn-secondary">
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
          )}
          <button type="submit" className="btn-primary">
            <Plus className="w-4 h-4" />
            <span>{editingId ? 'Update Reminder' : 'Add Reminder'}</span>
          </button>
        </div>
      </form>

      {/* Reminder List */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif-display text-2xl font-semibold">
            Reminders ({filteredReminders.length})
          </h2>

          <div
            className="inline-flex p-1 rounded-xl"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-soft)',
            }}
          >
            {(['all', 'active', 'completed'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    statusFilter === tab ? 'var(--bg-lavender-soft)' : 'transparent',
                  color:
                    statusFilter === tab
                      ? 'var(--accent-lavender-strong)'
                      : 'var(--text-secondary)',
                }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {filteredReminders.length === 0 ? (
          <EmptyState
            icon={BellRing}
            title={
              data.reminders.length === 0
                ? 'No reminders added yet'
                : 'No reminders in this view'
            }
            description="Create reminders for study, career goals, savings, or daily habits."
          />
        ) : (
          <div className="surface-card overflow-hidden">
            <div className="divide-y" style={{ borderColor: 'var(--border-soft)' }}>
              {filteredReminders.map((rem) => (
                <div
                  key={rem.id}
                  className="p-4 sm:px-6 flex items-center justify-between gap-3"
                  style={{ borderColor: 'var(--border-soft)' }}
                >
                  <button
                    type="button"
                    onClick={() => toggleReminder(rem.id)}
                    className="flex items-start gap-3 text-left min-w-0 flex-1 cursor-pointer"
                  >
                    {rem.completed ? (
                      <CheckCircle2
                        className="w-5 h-5 shrink-0 mt-0.5"
                        style={{ color: '#4d8b65' }}
                      />
                    ) : (
                      <Circle
                        className="w-5 h-5 shrink-0 mt-0.5"
                        style={{ color: 'var(--accent-lavender-strong)' }}
                      />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          rem.completed ? 'line-through opacity-60' : ''
                        }`}
                      >
                        {rem.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <span>{formatShortDate(rem.date)}</span>
                        {rem.note && <span>· {rem.note}</span>}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEdit(rem)}
                      className="p-2 rounded-lg cursor-pointer hover:opacity-75"
                      style={{ color: 'var(--text-secondary)' }}
                      title="Edit reminder"
                      aria-label="Edit reminder"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(rem)}
                      className="p-2 rounded-lg cursor-pointer hover:opacity-75"
                      style={{ color: 'var(--accent-pink-strong)' }}
                      title="Delete reminder"
                      aria-label="Delete reminder"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Reminder"
        message="Are you sure you want to delete this reminder?"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteReminder(deleteTarget.id);
            if (editingId === deleteTarget.id) resetForm();
            showToast('Reminder deleted.', 'info');
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};
