import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  AppData,
  DailyReflection,
  ImprovementEntry,
  JournalEntry,
  LearnedFromPerson,
  LifeLesson,
  PeopleNote,
  ReminderItem,
  SectionId,
  Transaction,
  UserSettings,
} from '../types';
import {
  clearAllStorage,
  createEmptyAppData,
  loadFromIndexedDB,
  loadFromLocalStorage,
  normalizeAppData,
  saveToIndexedDB,
  saveToLocalStorage,
} from '../utils/storage';
import { generateId, hashPasscode } from '../utils/crypto';
import { getTodayISO } from '../utils/date';
import {
  activateWaitingWorkerAndReload,
  compareSemver,
  fetchRemoteVersion,
  getCurrentAppVersion,
} from '../utils/ota';

interface ToastState {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'error';
}

export interface OtaState {
  currentVersion: string;
  remoteVersion: string | null;
  releaseNotes: string | null;
  updateAvailable: boolean;
  checking: boolean;
  lastCheckedAt: string | null;
  bannerDismissed: boolean;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface AppContextValue {
  data: AppData;
  activeSection: SectionId;
  setActiveSection: (section: SectionId) => void;
  calendarDate: string;
  setCalendarDate: (dateISO: string) => void;
  openDateInCalendar: (dateISO: string) => void;
  isLocked: boolean;
  unlockWithPasscode: (passcode: string) => Promise<boolean>;
  lockNow: () => void;
  updatePasscode: (newPasscode: string | null) => Promise<void>;
  updateSettings: (partial: Partial<UserSettings>) => void;
  toggleTheme: () => void;
  toast: ToastState | null;
  showToast: (message: string, tone?: 'success' | 'info' | 'error') => void;
  dismissToast: () => void;

  // Journals
  saveJournal: (
    entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => JournalEntry;
  deleteJournal: (id: string) => void;

  // Transactions
  saveTransaction: (
    tx: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Transaction;
  deleteTransaction: (id: string) => void;

  // Improvements
  saveImprovement: (
    entry: Omit<ImprovementEntry, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => ImprovementEntry;
  deleteImprovement: (id: string) => void;

  // People & Their Words
  savePeopleNote: (
    note: Omit<PeopleNote, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => PeopleNote;
  deletePeopleNote: (id: string) => void;

  // Life Lessons - Things I Will Never Repeat
  saveLifeLesson: (
    lesson: Omit<LifeLesson, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => LifeLesson;
  toggleLessonFavorite: (id: string) => void;
  deleteLifeLesson: (id: string) => void;

  // Learned From People
  saveLearnedFromPerson: (
    item: Omit<LearnedFromPerson, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => LearnedFromPerson;
  toggleLearnedPersonFavorite: (id: string) => void;
  deleteLearnedFromPerson: (id: string) => void;

  // Daily Reflection
  saveReflection: (
    reflection: Omit<DailyReflection, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => DailyReflection;
  deleteReflection: (id: string) => void;

  // Reminders
  saveReminder: (
    reminder: Omit<ReminderItem, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => ReminderItem;
  toggleReminder: (id: string) => void;
  deleteReminder: (id: string) => void;

  // Backup / Reset
  restoreBackup: (raw: unknown) => boolean;
  clearAllData: () => Promise<void>;

  // OTA Updates & PWA Install
  ota: OtaState;
  checkForUpdates: (manual?: boolean) => Promise<void>;
  applyOtaUpdate: () => void;
  dismissOtaBanner: () => void;
  canInstallApp: boolean;
  promptInstallApp: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function totalRecordCount(d: AppData): number {
  return (
    d.journals.length +
    d.transactions.length +
    d.improvements.length +
    d.peopleNotes.length +
    d.lifeLessons.length +
    d.learnedFromPeople.length +
    d.reflections.length +
    d.reminders.length
  );
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<AppData>(() => loadFromLocalStorage());
  const [activeSection, setActiveSection] = useState<SectionId>('dashboard');
  const [calendarDate, setCalendarDate] = useState<string>(() => getTodayISO());
  const [isLocked, setIsLocked] = useState<boolean>(() => Boolean(loadFromLocalStorage().settings.pinHash));
  const [toast, setToast] = useState<ToastState | null>(null);
  const [hydratedIdb, setHydratedIdb] = useState(false);

  const [ota, setOta] = useState<OtaState>(() => ({
    currentVersion: getCurrentAppVersion(),
    remoteVersion: null,
    releaseNotes: null,
    updateAvailable: false,
    checking: false,
    lastCheckedAt: null,
    bannerDismissed: false,
  }));
  const waitingWorkerRef = useRef<ServiceWorker | null>(null);
  const swRegistrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  // Check IndexedDB on mount in case it holds data or large photo when localStorage was empty
  useEffect(() => {
    let active = true;
    loadFromIndexedDB().then((idbData) => {
      if (!active) return;
      if (idbData) {
        setData((prev) => {
          const prevCount = totalRecordCount(prev);
          const idbCount = totalRecordCount(idbData);
          if (idbCount > prevCount || (!prev.settings.profilePhoto && idbData.settings.profilePhoto)) {
            if (idbData.settings.pinHash && !prev.settings.pinHash) {
              setIsLocked(true);
            }
            return idbData;
          }
          return prev;
        });
      }
      setHydratedIdb(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist on every change
  useEffect(() => {
    saveToLocalStorage(data);
    if (hydratedIdb) {
      void saveToIndexedDB(data);
    }
  }, [data, hydratedIdb]);

  // Apply theme class to html
  useEffect(() => {
    const root = document.documentElement;
    if (data.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [data.settings.theme]);

  const showToast = useCallback((message: string, tone: 'success' | 'info' | 'error' = 'success') => {
    const id = generateId();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3600);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const openDateInCalendar = useCallback((dateISO: string) => {
    setCalendarDate(dateISO);
    setActiveSection('calendar');
  }, []);

  const unlockWithPasscode = useCallback(
    async (passcode: string) => {
      if (!data.settings.pinHash) {
        setIsLocked(false);
        return true;
      }
      const hashed = await hashPasscode(passcode);
      if (hashed === data.settings.pinHash) {
        setIsLocked(false);
        return true;
      }
      return false;
    },
    [data.settings.pinHash]
  );

  const lockNow = useCallback(() => {
    if (data.settings.pinHash) {
      setIsLocked(true);
    }
  }, [data.settings.pinHash]);

  const updatePasscode = useCallback(async (newPasscode: string | null) => {
    if (!newPasscode || !newPasscode.trim()) {
      setData((prev) => ({
        ...prev,
        settings: { ...prev.settings, pinHash: null },
      }));
      setIsLocked(false);
      return;
    }
    const hashed = await hashPasscode(newPasscode);
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, pinHash: hashed },
    }));
  }, []);

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const saveJournal = useCallback(
    (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string): JournalEntry => {
      const now = new Date().toISOString();
      let saved!: JournalEntry;
      setData((prev) => {
        if (existingId) {
          const updated = prev.journals.map((item) => {
            if (item.id === existingId) {
              saved = { ...item, ...entry, updatedAt: now };
              return saved;
            }
            return item;
          });
          if (saved) return { ...prev, journals: updated };
        }
        saved = { ...entry, id: generateId(), createdAt: now, updatedAt: now };
        return { ...prev, journals: [saved, ...prev.journals] };
      });
      return saved;
    },
    []
  );

  const deleteJournal = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      journals: prev.journals.filter((j) => j.id !== id),
    }));
  }, []);

  const saveTransaction = useCallback(
    (tx: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string): Transaction => {
      const now = new Date().toISOString();
      let saved!: Transaction;
      setData((prev) => {
        if (existingId) {
          const updated = prev.transactions.map((item) => {
            if (item.id === existingId) {
              saved = { ...item, ...tx, updatedAt: now };
              return saved;
            }
            return item;
          });
          if (saved) return { ...prev, transactions: updated };
        }
        saved = { ...tx, id: generateId(), createdAt: now, updatedAt: now };
        return { ...prev, transactions: [saved, ...prev.transactions] };
      });
      return saved;
    },
    []
  );

  const deleteTransaction = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
  }, []);

  const saveImprovement = useCallback(
    (
      entry: Omit<ImprovementEntry, 'id' | 'createdAt' | 'updatedAt'>,
      existingId?: string
    ): ImprovementEntry => {
      const now = new Date().toISOString();
      let saved!: ImprovementEntry;
      setData((prev) => {
        if (existingId) {
          const updated = prev.improvements.map((item) => {
            if (item.id === existingId) {
              saved = { ...item, ...entry, updatedAt: now };
              return saved;
            }
            return item;
          });
          if (saved) return { ...prev, improvements: updated };
        }
        saved = { ...entry, id: generateId(), createdAt: now, updatedAt: now };
        return { ...prev, improvements: [saved, ...prev.improvements] };
      });
      return saved;
    },
    []
  );

  const deleteImprovement = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      improvements: prev.improvements.filter((i) => i.id !== id),
    }));
  }, []);

  const savePeopleNote = useCallback(
    (note: Omit<PeopleNote, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string): PeopleNote => {
      const now = new Date().toISOString();
      let saved!: PeopleNote;
      setData((prev) => {
        if (existingId) {
          const updated = prev.peopleNotes.map((item) => {
            if (item.id === existingId) {
              saved = { ...item, ...note, updatedAt: now };
              return saved;
            }
            return item;
          });
          if (saved) return { ...prev, peopleNotes: updated };
        }
        saved = { ...note, id: generateId(), createdAt: now, updatedAt: now };
        return { ...prev, peopleNotes: [saved, ...prev.peopleNotes] };
      });
      return saved;
    },
    []
  );

  const deletePeopleNote = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      peopleNotes: prev.peopleNotes.filter((p) => p.id !== id),
    }));
  }, []);

  const saveLifeLesson = useCallback(
    (lesson: Omit<LifeLesson, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string): LifeLesson => {
      const now = new Date().toISOString();
      let saved!: LifeLesson;
      setData((prev) => {
        if (existingId) {
          const updated = prev.lifeLessons.map((item) => {
            if (item.id === existingId) {
              saved = { ...item, ...lesson, updatedAt: now };
              return saved;
            }
            return item;
          });
          if (saved) return { ...prev, lifeLessons: updated };
        }
        saved = { ...lesson, id: generateId(), createdAt: now, updatedAt: now };
        return { ...prev, lifeLessons: [saved, ...prev.lifeLessons] };
      });
      return saved;
    },
    []
  );

  const toggleLessonFavorite = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      lifeLessons: prev.lifeLessons.map((l) =>
        l.id === id ? { ...l, isFavorite: !l.isFavorite, updatedAt: new Date().toISOString() } : l
      ),
    }));
  }, []);

  const deleteLifeLesson = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      lifeLessons: prev.lifeLessons.filter((l) => l.id !== id),
    }));
  }, []);

  const saveLearnedFromPerson = useCallback(
    (
      item: Omit<LearnedFromPerson, 'id' | 'createdAt' | 'updatedAt'>,
      existingId?: string
    ): LearnedFromPerson => {
      const now = new Date().toISOString();
      let saved!: LearnedFromPerson;
      setData((prev) => {
        if (existingId) {
          const updated = prev.learnedFromPeople.map((el) => {
            if (el.id === existingId) {
              saved = { ...el, ...item, updatedAt: now };
              return saved;
            }
            return el;
          });
          if (saved) return { ...prev, learnedFromPeople: updated };
        }
        saved = { ...item, id: generateId(), createdAt: now, updatedAt: now };
        return { ...prev, learnedFromPeople: [saved, ...prev.learnedFromPeople] };
      });
      return saved;
    },
    []
  );

  const toggleLearnedPersonFavorite = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      learnedFromPeople: prev.learnedFromPeople.map((item) =>
        item.id === id
          ? { ...item, isFavorite: !item.isFavorite, updatedAt: new Date().toISOString() }
          : item
      ),
    }));
  }, []);

  const deleteLearnedFromPerson = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      learnedFromPeople: prev.learnedFromPeople.filter((item) => item.id !== id),
    }));
  }, []);

  const saveReflection = useCallback(
    (
      reflection: Omit<DailyReflection, 'id' | 'createdAt' | 'updatedAt'>,
      existingId?: string
    ): DailyReflection => {
      const now = new Date().toISOString();
      let saved!: DailyReflection;
      setData((prev) => {
        if (existingId) {
          const updated = prev.reflections.map((item) => {
            if (item.id === existingId) {
              saved = { ...item, ...reflection, updatedAt: now };
              return saved;
            }
            return item;
          });
          if (saved) return { ...prev, reflections: updated };
        }
        saved = { ...reflection, id: generateId(), createdAt: now, updatedAt: now };
        return { ...prev, reflections: [saved, ...prev.reflections] };
      });
      return saved;
    },
    []
  );

  const deleteReflection = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      reflections: prev.reflections.filter((r) => r.id !== id),
    }));
  }, []);

  const saveReminder = useCallback(
    (
      reminder: Omit<ReminderItem, 'id' | 'createdAt' | 'updatedAt'>,
      existingId?: string
    ): ReminderItem => {
      const now = new Date().toISOString();
      let saved!: ReminderItem;
      setData((prev) => {
        if (existingId) {
          const updated = prev.reminders.map((item) => {
            if (item.id === existingId) {
              saved = { ...item, ...reminder, updatedAt: now };
              return saved;
            }
            return item;
          });
          if (saved) return { ...prev, reminders: updated };
        }
        saved = { ...reminder, id: generateId(), createdAt: now, updatedAt: now };
        return { ...prev, reminders: [saved, ...prev.reminders] };
      });
      return saved;
    },
    []
  );

  const toggleReminder = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === id ? { ...r, completed: !r.completed, updatedAt: new Date().toISOString() } : r
      ),
    }));
  }, []);

  const deleteReminder = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
  }, []);

  const restoreBackup = useCallback((raw: unknown): boolean => {
    try {
      if (!raw || typeof raw !== 'object') return false;
      const obj = raw as Record<string, unknown>;
      const hasKnownKey =
        'journals' in obj || 'transactions' in obj || 'improvements' in obj || 'settings' in obj;
      if (!hasKnownKey) return false;
      const normalized = normalizeAppData(raw);
      setData(normalized);
      setIsLocked(false);
      return true;
    } catch {
      return false;
    }
  }, []);

  const clearAllData = useCallback(async () => {
    await clearAllStorage();
    const fresh = createEmptyAppData();
    setData(fresh);
    setIsLocked(false);
    setActiveSection('dashboard');
  }, []);

  const checkForUpdates = useCallback(
    async (manual = false) => {
      setOta((prev) => ({ ...prev, checking: true }));
      try {
        if (swRegistrationRef.current) {
          await swRegistrationRef.current.update().catch(() => {});
          if (swRegistrationRef.current.waiting) {
            waitingWorkerRef.current = swRegistrationRef.current.waiting;
          }
        }
        const manifest = await fetchRemoteVersion();
        const nowLabel = new Date().toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        });
        const current = getCurrentAppVersion();
        const hasNewVersion = Boolean(
          manifest && compareSemver(manifest.version, current) > 0
        );
        const hasWaitingWorker = Boolean(waitingWorkerRef.current);
        const updateReady = hasNewVersion || hasWaitingWorker;

        setOta((prev) => ({
          ...prev,
          remoteVersion: manifest?.version ?? prev.remoteVersion,
          releaseNotes: manifest?.notes ?? prev.releaseNotes,
          updateAvailable: updateReady,
          checking: false,
          lastCheckedAt: nowLabel,
          bannerDismissed: updateReady && manual ? false : prev.bannerDismissed,
        }));

        if (manual) {
          if (updateReady) {
            showToast(
              `Update ${manifest?.version ? `v${manifest.version} ` : ''}is ready to install.`
            );
          } else {
            showToast(`You are on the latest version (v${current}).`, 'info');
          }
        }
      } catch {
        setOta((prev) => ({ ...prev, checking: false }));
        if (manual) {
          showToast('Could not check for updates right now.', 'error');
        }
      }
    },
    [showToast]
  );

  const applyOtaUpdate = useCallback(() => {
    activateWaitingWorkerAndReload(waitingWorkerRef.current);
  }, []);

  const dismissOtaBanner = useCallback(() => {
    setOta((prev) => ({ ...prev, bannerDismissed: true }));
  }, []);

  const promptInstallApp = useCallback(async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
      showToast("It's me has been added to your device.");
    }
  }, [installPrompt, showToast]);

  // Register Service Worker (production) & capture PWA install prompt + automatic OTA checks
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
      return;
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    if (
      import.meta.env?.PROD &&
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator
    ) {
      const base = import.meta.env.BASE_URL || './';
      const swPath = `${base.endsWith('/') ? base : `${base}/`}sw.js`;
      navigator.serviceWorker
        .register(swPath)
        .then((registration) => {
          swRegistrationRef.current = registration;

          if (registration.waiting) {
            waitingWorkerRef.current = registration.waiting;
            setOta((prev) => ({ ...prev, updateAvailable: true, bannerDismissed: false }));
          }

          registration.addEventListener('updatefound', () => {
            const installing = registration.installing;
            if (!installing) return;
            installing.addEventListener('statechange', () => {
              if (installing.state === 'installed' && navigator.serviceWorker.controller) {
                waitingWorkerRef.current = registration.waiting || installing;
                setOta((prev) => ({ ...prev, updateAvailable: true, bannerDismissed: false }));
              }
            });
          });
        })
        .catch(() => {
          // Ignore SW registration error on unsupported origins
        });
    }

    // Check remote version manifest once on launch and when app regains focus
    void checkForUpdates(false);
    const onFocus = () => {
      void checkForUpdates(false);
    };
    window.addEventListener('focus', onFocus);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('focus', onFocus);
    };
  }, [checkForUpdates]);

  return (
    <AppContext.Provider
      value={{
        data,
        activeSection,
        setActiveSection,
        calendarDate,
        setCalendarDate,
        openDateInCalendar,
        isLocked,
        unlockWithPasscode,
        lockNow,
        updatePasscode,
        updateSettings,
        toggleTheme,
        toast,
        showToast,
        dismissToast,
        saveJournal,
        deleteJournal,
        saveTransaction,
        deleteTransaction,
        saveImprovement,
        deleteImprovement,
        savePeopleNote,
        deletePeopleNote,
        saveLifeLesson,
        toggleLessonFavorite,
        deleteLifeLesson,
        saveLearnedFromPerson,
        toggleLearnedPersonFavorite,
        deleteLearnedFromPerson,
        saveReflection,
        deleteReflection,
        saveReminder,
        toggleReminder,
        deleteReminder,
        restoreBackup,
        clearAllData,
        ota,
        checkForUpdates,
        applyOtaUpdate,
        dismissOtaBanner,
        canInstallApp: Boolean(installPrompt),
        promptInstallApp,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
