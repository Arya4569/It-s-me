import React, { useMemo, useState } from 'react';
import { ShieldAlert, Heart, Search, Edit3, Trash2, Check, X, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LearnedFromPerson, LifeLesson } from '../../types';
import { formatFullDate, getTodayISO } from '../../utils/date';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { EmptyState } from '../common/EmptyState';

interface LessonFormState {
  date: string;
  whatHappened: string;
  mistakeMade: string;
  lessonLearned: string;
  neverRepeat: string;
  rememberForever: string;
  promiseToSelf: string;
  isFavorite: boolean;
}

const emptyLesson = (date = getTodayISO()): LessonFormState => ({
  date,
  whatHappened: '',
  mistakeMade: '',
  lessonLearned: '',
  neverRepeat: '',
  rememberForever: '',
  promiseToSelf: '',
  isFavorite: false,
});

interface LearnedPersonFormState {
  date: string;
  personOrContext: string;
  observation: string;
  lesson: string;
  isFavorite: boolean;
}

const emptyLearnedPerson = (date = getTodayISO()): LearnedPersonFormState => ({
  date,
  personOrContext: '',
  observation: '',
  lesson: '',
  isFavorite: false,
});

export const LessonsSection: React.FC = () => {
  const {
    data,
    saveLifeLesson,
    toggleLessonFavorite,
    deleteLifeLesson,
    saveLearnedFromPerson,
    toggleLearnedPersonFavorite,
    deleteLearnedFromPerson,
    showToast,
  } = useApp();

  const today = getTodayISO();
  const [activeTab, setActiveTab] = useState<'never-repeat' | 'from-people'>('never-repeat');

  // Never Repeat state
  const [lessonForm, setLessonForm] = useState<LessonFormState>(() => emptyLesson(today));
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [showFullLessonStory, setShowFullLessonStory] = useState<boolean>(false);
  const [lessonError, setLessonError] = useState<string>('');
  const [lessonSearch, setLessonSearch] = useState<string>('');
  const [favoritesOnly, setFavoritesOnly] = useState<boolean>(false);
  const [deleteLessonTarget, setDeleteLessonTarget] = useState<LifeLesson | null>(null);

  // Learned From People state
  const [personForm, setPersonForm] = useState<LearnedPersonFormState>(() =>
    emptyLearnedPerson(today)
  );
  const [editingPersonId, setEditingPersonId] = useState<string | null>(null);
  const [personError, setPersonError] = useState<string>('');
  const [personSearch, setPersonSearch] = useState<string>('');
  const [deletePersonTarget, setDeletePersonTarget] = useState<LearnedFromPerson | null>(null);

  const handleSaveLesson = (e: React.FormEvent) => {
    e.preventDefault();
    const hasContent = Boolean(
      lessonForm.whatHappened.trim() ||
        lessonForm.mistakeMade.trim() ||
        lessonForm.lessonLearned.trim() ||
        lessonForm.neverRepeat.trim() ||
        lessonForm.rememberForever.trim() ||
        lessonForm.promiseToSelf.trim()
    );
    if (!lessonForm.date) {
      setLessonError('Please choose a date.');
      return;
    }
    if (!hasContent) {
      setLessonError('Please write at least one part of your lesson before saving.');
      return;
    }

    saveLifeLesson(lessonForm, editingLessonId || undefined);
    showToast(editingLessonId ? 'Life lesson updated.' : 'Life lesson saved. Stay wise. ♡');
    setEditingLessonId(null);
    setLessonForm(emptyLesson(today));
    setShowFullLessonStory(false);
    setLessonError('');
  };

  const handleEditLesson = (item: LifeLesson) => {
    setEditingLessonId(item.id);
    setLessonForm({
      date: item.date,
      whatHappened: item.whatHappened,
      mistakeMade: item.mistakeMade,
      lessonLearned: item.lessonLearned,
      neverRepeat: item.neverRepeat,
      rememberForever: item.rememberForever,
      promiseToSelf: item.promiseToSelf,
      isFavorite: item.isFavorite,
    });
    setShowFullLessonStory(
      Boolean(item.whatHappened || item.mistakeMade || item.rememberForever)
    );
    setLessonError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSavePersonLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personForm.personOrContext.trim() && !personForm.lesson.trim()) {
      setPersonError('Please write who you learned from or the lesson you observed.');
      return;
    }
    saveLearnedFromPerson(personForm, editingPersonId || undefined);
    showToast(
      editingPersonId ? 'Record updated.' : 'Lesson from people saved.'
    );
    setEditingPersonId(null);
    setPersonForm(emptyLearnedPerson(today));
    setPersonError('');
  };

  const handleEditPersonLesson = (item: LearnedFromPerson) => {
    setEditingPersonId(item.id);
    setPersonForm({
      date: item.date,
      personOrContext: item.personOrContext,
      observation: item.observation,
      lesson: item.lesson,
      isFavorite: item.isFavorite,
    });
    setPersonError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredLessons = useMemo(() => {
    const q = lessonSearch.trim().toLowerCase();
    return [...data.lifeLessons]
      .filter((l) => {
        if (favoritesOnly && !l.isFavorite) return false;
        if (!q) return true;
        return [
          l.date,
          l.whatHappened,
          l.mistakeMade,
          l.lessonLearned,
          l.neverRepeat,
          l.rememberForever,
          l.promiseToSelf,
        ]
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [data.lifeLessons, lessonSearch, favoritesOnly]);

  const filteredLearnedFromPeople = useMemo(() => {
    const q = personSearch.trim().toLowerCase();
    return [...data.learnedFromPeople]
      .filter((item) => {
        if (favoritesOnly && !item.isFavorite) return false;
        if (!q) return true;
        return [item.date, item.personOrContext, item.observation, item.lesson]
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [data.learnedFromPeople, personSearch, favoritesOnly]);

  return (
    <div className="space-y-6 animate-gentle">
      {/* Header & Section Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold">
            {activeTab === 'never-repeat'
              ? 'Things I Will Never Repeat'
              : 'Things I Learned From People'}
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            {activeTab === 'never-repeat'
              ? 'Life lessons, mistakes turned into wisdom, and promises you make to yourself.'
              : "Meaningful lessons observed from other people's actions and behavior."}
          </p>
        </div>

        <div
          className="flex flex-col sm:flex-row sm:inline-flex p-1 rounded-xl w-full sm:w-auto gap-1"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-soft)',
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('never-repeat')}
            className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor:
                activeTab === 'never-repeat' ? 'var(--bg-lavender-soft)' : 'transparent',
              color:
                activeTab === 'never-repeat'
                  ? 'var(--accent-lavender-strong)'
                  : 'var(--text-secondary)',
            }}
          >
            Things I Will Never Repeat ({data.lifeLessons.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('from-people')}
            className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            style={{
              backgroundColor:
                activeTab === 'from-people' ? 'var(--bg-pink-soft)' : 'transparent',
              color:
                activeTab === 'from-people'
                  ? 'var(--accent-pink-strong)'
                  : 'var(--text-secondary)',
            }}
          >
            Things I Learned From People ({data.learnedFromPeople.length})
          </button>
        </div>
      </div>

      {activeTab === 'never-repeat' ? (
        <>
          {/* Things I Will Never Repeat Form */}
          <form onSubmit={handleSaveLesson} className="surface-card p-6 sm:p-8 space-y-5">
            <div
              className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b"
              style={{ borderColor: 'var(--border-soft)' }}
            >
              <h2 className="font-serif-display text-2xl font-semibold">
                {editingLessonId ? 'Edit Life Lesson' : 'Save an Important Lesson'}
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setLessonForm((p) => ({ ...p, isFavorite: !p.isFavorite }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors"
                  style={{
                    backgroundColor: lessonForm.isFavorite
                      ? 'var(--bg-pink-soft)'
                      : 'var(--bg-surface-soft)',
                    color: lessonForm.isFavorite
                      ? 'var(--accent-pink-strong)'
                      : 'var(--text-secondary)',
                    border: '1px solid var(--border-soft)',
                  }}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${lessonForm.isFavorite ? 'fill-current' : ''}`}
                  />
                  <span>{lessonForm.isFavorite ? 'Favourited' : 'Mark Favourite'}</span>
                </button>

                <input
                  type="date"
                  value={lessonForm.date}
                  onChange={(e) => setLessonForm((p) => ({ ...p, date: e.target.value }))}
                  className="input-field !w-auto !py-1.5 !px-3 text-sm"
                  aria-label="Lesson date"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium" htmlFor="ll-never">
                  What should I never repeat?
                </label>
                <textarea
                  id="ll-never"
                  rows={2}
                  value={lessonForm.neverRepeat}
                  onChange={(e) =>
                    setLessonForm((p) => ({ ...p, neverRepeat: e.target.value }))
                  }
                  placeholder="A boundary or rule to protect your future self..."
                  className="input-field resize-y"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium" htmlFor="ll-learned">
                  What did I learn from it?
                </label>
                <textarea
                  id="ll-learned"
                  rows={2}
                  value={lessonForm.lessonLearned}
                  onChange={(e) =>
                    setLessonForm((p) => ({ ...p, lessonLearned: e.target.value }))
                  }
                  placeholder="The truth this experience revealed..."
                  className="input-field resize-y"
                />
              </div>

              <div className="md:col-span-2 space-y-1.5">
                <label className="block text-sm font-medium" htmlFor="ll-promise">
                  What promise am I making to myself?
                </label>
                <textarea
                  id="ll-promise"
                  rows={2}
                  value={lessonForm.promiseToSelf}
                  onChange={(e) =>
                    setLessonForm((p) => ({ ...p, promiseToSelf: e.target.value }))
                  }
                  placeholder="I promise myself..."
                  className="input-field resize-y"
                />
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowFullLessonStory((s) => !s)}
                className="text-xs font-medium cursor-pointer hover:underline"
                style={{ color: 'var(--accent-lavender-strong)' }}
              >
                {showFullLessonStory
                  ? '− Hide optional story fields'
                  : '+ Add full story (What happened, Mistake made, Remember forever)'}
              </button>
            </div>

            {showFullLessonStory && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium" htmlFor="ll-happened">
                    What happened?
                  </label>
                  <textarea
                    id="ll-happened"
                    rows={2}
                    value={lessonForm.whatHappened}
                    onChange={(e) =>
                      setLessonForm((p) => ({ ...p, whatHappened: e.target.value }))
                    }
                    placeholder="Describe the situation..."
                    className="input-field resize-y"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium" htmlFor="ll-mistake">
                    What mistake did I make?
                  </label>
                  <textarea
                    id="ll-mistake"
                    rows={2}
                    value={lessonForm.mistakeMade}
                    onChange={(e) =>
                      setLessonForm((p) => ({ ...p, mistakeMade: e.target.value }))
                    }
                    placeholder="Where did things go wrong?"
                    className="input-field resize-y"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium" htmlFor="ll-forever">
                    What should I remember forever?
                  </label>
                  <textarea
                    id="ll-forever"
                    rows={2}
                    value={lessonForm.rememberForever}
                    onChange={(e) =>
                      setLessonForm((p) => ({ ...p, rememberForever: e.target.value }))
                    }
                    placeholder="Keep this close to your heart..."
                    className="input-field resize-y"
                  />
                </div>
              </div>
            )}

            {lessonError && (
              <p className="text-sm" style={{ color: 'var(--accent-pink-strong)' }}>
                {lessonError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              {editingLessonId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingLessonId(null);
                    setLessonForm(emptyLesson(today));
                  }}
                  className="btn-secondary"
                >
                  <X className="w-4 h-4" />
                  <span>Cancel Edit</span>
                </button>
              )}
              <button type="submit" className="btn-primary">
                <Check className="w-4 h-4" />
                <span>{editingLessonId ? 'Update Lesson' : 'Save Life Lesson'}</span>
              </button>
            </div>
          </form>

          {/* Search & List */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-serif-display text-2xl font-semibold">
                Saved Lessons ({filteredLessons.length})
              </h2>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setFavoritesOnly((f) => !f)}
                  className="btn-secondary !py-2 text-xs"
                  style={
                    favoritesOnly
                      ? {
                          backgroundColor: 'var(--bg-pink-soft)',
                          color: 'var(--accent-pink-strong)',
                          borderColor: 'var(--accent-pink)',
                        }
                      : undefined
                  }
                >
                  <Heart className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-current' : ''}`} />
                  <span>Favourites Only</span>
                </button>
                <div className="relative">
                  <Search
                    className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)' }}
                  />
                  <input
                    type="text"
                    value={lessonSearch}
                    onChange={(e) => setLessonSearch(e.target.value)}
                    placeholder="Search lessons..."
                    className="input-field !pl-9 !py-2 text-sm sm:w-60"
                  />
                </div>
              </div>
            </div>

            {filteredLessons.length === 0 ? (
              <EmptyState
                icon={ShieldAlert}
                title={
                  data.lifeLessons.length === 0
                    ? 'No life lessons saved yet'
                    : 'No lessons match your filter'
                }
                description="Write down hard-earned wisdom and promises to yourself so you never repeat the same pain."
              />
            ) : (
              <div className="space-y-4">
                {filteredLessons.map((lesson) => (
                  <article key={lesson.id} className="surface-card p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-serif-display text-xl font-semibold">
                        {formatFullDate(lesson.date)}
                      </h3>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleLessonFavorite(lesson.id)}
                          className="p-2 rounded-lg cursor-pointer transition-colors"
                          style={
                            lesson.isFavorite
                              ? {
                                  backgroundColor: 'var(--bg-pink-soft)',
                                  color: 'var(--accent-pink-strong)',
                                }
                              : { color: 'var(--text-muted)' }
                          }
                          title={lesson.isFavorite ? 'Remove from favourites' : 'Mark as favourite'}
                          aria-label={lesson.isFavorite ? 'Remove from favourites' : 'Mark as favourite'}
                        >
                          <Heart
                            className={`w-4 h-4 ${lesson.isFavorite ? 'fill-current' : ''}`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEditLesson(lesson)}
                          className="btn-secondary !py-1.5 !px-3 text-xs"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteLessonTarget(lesson)}
                          className="btn-secondary !py-1.5 !px-3 text-xs"
                          style={{ color: 'var(--accent-pink-strong)' }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-sm">
                      {lesson.whatHappened && (
                        <div className="surface-soft p-3.5">
                          <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                            What happened
                          </p>
                          <p className="whitespace-pre-wrap">{lesson.whatHappened}</p>
                        </div>
                      )}
                      {lesson.mistakeMade && (
                        <div className="surface-soft p-3.5">
                          <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                            Mistake made
                          </p>
                          <p className="whitespace-pre-wrap">{lesson.mistakeMade}</p>
                        </div>
                      )}
                      {lesson.lessonLearned && (
                        <div className="surface-soft p-3.5">
                          <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                            What I learned
                          </p>
                          <p className="whitespace-pre-wrap">{lesson.lessonLearned}</p>
                        </div>
                      )}
                      {lesson.neverRepeat && (
                        <div
                          className="p-3.5 rounded-2xl"
                          style={{ backgroundColor: 'var(--bg-pink-soft)' }}
                        >
                          <p
                            className="text-xs font-semibold mb-1"
                            style={{ color: 'var(--accent-pink-strong)' }}
                          >
                            What I will never repeat
                          </p>
                          <p className="whitespace-pre-wrap font-medium">{lesson.neverRepeat}</p>
                        </div>
                      )}
                      {lesson.rememberForever && (
                        <div className="surface-soft p-3.5">
                          <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                            Remember forever
                          </p>
                          <p className="whitespace-pre-wrap">{lesson.rememberForever}</p>
                        </div>
                      )}
                      {lesson.promiseToSelf && (
                        <div
                          className="p-3.5 rounded-2xl"
                          style={{ backgroundColor: 'var(--bg-lavender-soft)' }}
                        >
                          <p
                            className="text-xs font-semibold mb-1"
                            style={{ color: 'var(--accent-lavender-strong)' }}
                          >
                            Promise to myself
                          </p>
                          <p className="whitespace-pre-wrap font-medium">{lesson.promiseToSelf}</p>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      ) : (
        <>
          {/* Things I Learned From People Form */}
          <form onSubmit={handleSavePersonLesson} className="surface-card p-6 sm:p-8 space-y-5">
            <div
              className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b"
              style={{ borderColor: 'var(--border-soft)' }}
            >
              <h2 className="font-serif-display text-2xl font-semibold">
                {editingPersonId
                  ? 'Edit Lesson From People'
                  : 'Save a Lesson Learned From Someone'}
              </h2>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setPersonForm((p) => ({ ...p, isFavorite: !p.isFavorite }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer"
                  style={{
                    backgroundColor: personForm.isFavorite
                      ? 'var(--bg-pink-soft)'
                      : 'var(--bg-surface-soft)',
                    color: personForm.isFavorite
                      ? 'var(--accent-pink-strong)'
                      : 'var(--text-secondary)',
                    border: '1px solid var(--border-soft)',
                  }}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${personForm.isFavorite ? 'fill-current' : ''}`}
                  />
                  <span>Favourite</span>
                </button>
                <input
                  type="date"
                  value={personForm.date}
                  onChange={(e) => setPersonForm((p) => ({ ...p, date: e.target.value }))}
                  className="input-field !w-auto !py-1.5 !px-3 text-sm"
                  aria-label="Date"
                  required
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium" htmlFor="lfp-who">
                  Who / Situation
                </label>
                <input
                  id="lfp-who"
                  type="text"
                  value={personForm.personOrContext}
                  onChange={(e) =>
                    setPersonForm((p) => ({ ...p, personOrContext: e.target.value }))
                  }
                  placeholder="e.g., A colleague, a friend, a stranger's kindness..."
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium" htmlFor="lfp-obs">
                    What did their actions or behavior show?
                  </label>
                  <textarea
                    id="lfp-obs"
                    rows={3}
                    value={personForm.observation}
                    onChange={(e) =>
                      setPersonForm((p) => ({ ...p, observation: e.target.value }))
                    }
                    placeholder="Notice how they acted, treated others, or handled difficulty..."
                    className="input-field resize-y"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium" htmlFor="lfp-lesson">
                    Meaningful lesson I learned
                  </label>
                  <textarea
                    id="lfp-lesson"
                    rows={3}
                    value={personForm.lesson}
                    onChange={(e) =>
                      setPersonForm((p) => ({ ...p, lesson: e.target.value }))
                    }
                    placeholder="What wisdom does this give me for my own life?"
                    className="input-field resize-y"
                  />
                </div>
              </div>
            </div>

            {personError && (
              <p className="text-sm" style={{ color: 'var(--accent-pink-strong)' }}>
                {personError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              {editingPersonId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingPersonId(null);
                    setPersonForm(emptyLearnedPerson(today));
                  }}
                  className="btn-secondary"
                >
                  <X className="w-4 h-4" />
                  <span>Cancel Edit</span>
                </button>
              )}
              <button type="submit" className="btn-primary">
                <Check className="w-4 h-4" />
                <span>{editingPersonId ? 'Update Record' : 'Save Lesson'}</span>
              </button>
            </div>
          </form>

          {/* List */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-serif-display text-2xl font-semibold">
                Lessons From People ({filteredLearnedFromPeople.length})
              </h2>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setFavoritesOnly((f) => !f)}
                  className="btn-secondary !py-2 text-xs"
                  style={
                    favoritesOnly
                      ? {
                          backgroundColor: 'var(--bg-pink-soft)',
                          color: 'var(--accent-pink-strong)',
                          borderColor: 'var(--accent-pink)',
                        }
                      : undefined
                  }
                >
                  <Heart className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-current' : ''}`} />
                  <span>Favourites Only</span>
                </button>
                <div className="relative">
                  <Search
                    className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)' }}
                  />
                  <input
                    type="text"
                    value={personSearch}
                    onChange={(e) => setPersonSearch(e.target.value)}
                    placeholder="Search lessons..."
                    className="input-field !pl-9 !py-2 text-sm sm:w-60"
                  />
                </div>
              </div>
            </div>

            {filteredLearnedFromPeople.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No lessons from people saved yet"
                description="Save meaningful observations from how people act, speak, and treat others."
              />
            ) : (
              <div className="space-y-4">
                {filteredLearnedFromPeople.map((item) => (
                  <article key={item.id} className="surface-card p-6 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-serif-display text-xl font-semibold">
                          {item.personOrContext || 'Life Observation'}
                        </h3>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {formatFullDate(item.date)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleLearnedPersonFavorite(item.id)}
                          className="p-2 rounded-lg cursor-pointer transition-colors"
                          style={
                            item.isFavorite
                              ? {
                                  backgroundColor: 'var(--bg-pink-soft)',
                                  color: 'var(--accent-pink-strong)',
                                }
                              : { color: 'var(--text-muted)' }
                          }
                          title={item.isFavorite ? 'Remove from favourites' : 'Mark as favourite'}
                          aria-label={item.isFavorite ? 'Remove from favourites' : 'Mark as favourite'}
                        >
                          <Heart
                            className={`w-4 h-4 ${item.isFavorite ? 'fill-current' : ''}`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEditPersonLesson(item)}
                          className="btn-secondary !py-1.5 !px-3 text-xs"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletePersonTarget(item)}
                          className="btn-secondary !py-1.5 !px-3 text-xs"
                          style={{ color: 'var(--accent-pink-strong)' }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-sm">
                      {item.observation && (
                        <div className="surface-soft p-3.5">
                          <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                            What I observed
                          </p>
                          <p className="whitespace-pre-wrap">{item.observation}</p>
                        </div>
                      )}
                      {item.lesson && (
                        <div
                          className="p-3.5 rounded-2xl"
                          style={{ backgroundColor: 'var(--bg-lavender-soft)' }}
                        >
                          <p
                            className="text-xs font-semibold mb-1"
                            style={{ color: 'var(--accent-lavender-strong)' }}
                          >
                            Meaningful lesson learned
                          </p>
                          <p className="whitespace-pre-wrap font-medium">{item.lesson}</p>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteLessonTarget)}
        title="Delete Life Lesson"
        message="Are you sure you want to delete this life lesson?"
        onCancel={() => setDeleteLessonTarget(null)}
        onConfirm={() => {
          if (deleteLessonTarget) {
            deleteLifeLesson(deleteLessonTarget.id);
            if (editingLessonId === deleteLessonTarget.id) {
              setEditingLessonId(null);
              setLessonForm(emptyLesson(today));
            }
            showToast('Life lesson deleted.', 'info');
            setDeleteLessonTarget(null);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deletePersonTarget)}
        title="Delete Record"
        message="Are you sure you want to delete this record?"
        onCancel={() => setDeletePersonTarget(null)}
        onConfirm={() => {
          if (deletePersonTarget) {
            deleteLearnedFromPerson(deletePersonTarget.id);
            if (editingPersonId === deletePersonTarget.id) {
              setEditingPersonId(null);
              setPersonForm(emptyLearnedPerson(today));
            }
            showToast('Record deleted.', 'info');
            setDeletePersonTarget(null);
          }
        }}
      />
    </div>
  );
};
