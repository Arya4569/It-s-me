import { AppData, UserSettings } from '../types';

const STORAGE_KEY = 'itsme_myday_data_v1';
const IDB_NAME = 'itsme_myday_db';
const IDB_STORE = 'app_state';
const IDB_KEY = 'primary';

export const DEFAULT_SETTINGS: UserSettings = {
  profileName: '',
  profilePhoto: '',
  theme: 'light',
  currency: 'INR',
  pinHash: null,
};

export function createEmptyAppData(): AppData {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    journals: [],
    transactions: [],
    improvements: [],
    peopleNotes: [],
    lifeLessons: [],
    learnedFromPeople: [],
    reflections: [],
    reminders: [],
  };
}

export function normalizeAppData(raw: unknown): AppData {
  const empty = createEmptyAppData();
  if (!raw || typeof raw !== 'object') return empty;

  const obj = raw as Partial<AppData>;
  const settingsRaw = (obj.settings && typeof obj.settings === 'object' ? obj.settings : {}) as Partial<UserSettings>;

  return {
    version: 1,
    settings: {
      profileName: typeof settingsRaw.profileName === 'string' ? settingsRaw.profileName : '',
      profilePhoto: typeof settingsRaw.profilePhoto === 'string' ? settingsRaw.profilePhoto : '',
      theme: settingsRaw.theme === 'dark' ? 'dark' : 'light',
      currency:
        settingsRaw.currency && ['INR', 'USD', 'EUR', 'GBP', 'JPY'].includes(settingsRaw.currency)
          ? settingsRaw.currency
          : 'INR',
      pinHash: typeof settingsRaw.pinHash === 'string' ? settingsRaw.pinHash : null,
    },
    journals: Array.isArray(obj.journals) ? obj.journals : [],
    transactions: Array.isArray(obj.transactions) ? obj.transactions : [],
    improvements: Array.isArray(obj.improvements) ? obj.improvements : [],
    peopleNotes: Array.isArray(obj.peopleNotes) ? obj.peopleNotes : [],
    lifeLessons: Array.isArray(obj.lifeLessons) ? obj.lifeLessons : [],
    learnedFromPeople: Array.isArray(obj.learnedFromPeople) ? obj.learnedFromPeople : [],
    reflections: Array.isArray(obj.reflections) ? obj.reflections : [],
    reminders: Array.isArray(obj.reminders) ? obj.reminders : [],
  };
}

export function loadFromLocalStorage(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyAppData();
    return normalizeAppData(JSON.parse(raw));
  } catch {
    return createEmptyAppData();
  }
}

export function saveToLocalStorage(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // IndexedDB acts as larger backup if localStorage quota is tight (e.g. large photo)
  }
}

let cachedDbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (cachedDbPromise) return cachedDbPromise;
  cachedDbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      cachedDbPromise = null;
      reject(new Error('IndexedDB not supported'));
      return;
    }
    const request = indexedDB.open(IDB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onclose = () => {
        cachedDbPromise = null;
      };
      db.onversionchange = () => {
        db.close();
        cachedDbPromise = null;
      };
      resolve(db);
    };
    request.onerror = () => {
      cachedDbPromise = null;
      reject(request.error);
    };
  });
  return cachedDbPromise;
}

export async function loadFromIndexedDB(): Promise<AppData | null> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => {
        if (req.result) {
          resolve(normalizeAppData(req.result));
        } else {
          resolve(null);
        }
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function saveToIndexedDB(data: AppData): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      const req = store.put(data, IDB_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Fallback already handled via localStorage
  }
}

export async function clearAllStorage(): Promise<void> {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      const req = store.delete(IDB_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // ignore
  }
}

export function buildReadableTextExport(data: AppData): string {
  const lines: string[] = [];
  lines.push("IT'S ME — MYDAY PERSONAL LIFE ARCHIVE");
  lines.push(`Exported on: ${new Date().toLocaleString('en-US')}`);
  if (data.settings.profileName) {
    lines.push(`Owner: ${data.settings.profileName}`);
  }
  lines.push('====================================================\n');

  lines.push(`DAILY JOURNAL ENTRIES (${data.journals.length})`);
  lines.push('----------------------------------------------------');
  data.journals.forEach((j, idx) => {
    lines.push(`\n[${idx + 1}] Date: ${j.date} | Day mood: ${j.howWasDay || '-'}`);
    if (j.whatHappened) lines.push(`What happened: ${j.whatHappened}`);
    if (j.madeHappy) lines.push(`Made me happy: ${j.madeHappy}`);
    if (j.madeSad) lines.push(`Made me sad: ${j.madeSad}`);
    if (j.thinkingAbout) lines.push(`Thinking about: ${j.thinkingAbout}`);
    if (j.feelingRightNow) lines.push(`Feeling right now: ${j.feelingRightNow}`);
    if (j.bestMoment) lines.push(`Best moment: ${j.bestMoment}`);
    if (j.otherThoughts) lines.push(`Other thoughts: ${j.otherThoughts}`);
  });

  lines.push(`\n\nMONEY TRANSACTIONS (${data.transactions.length})`);
  lines.push('----------------------------------------------------');
  data.transactions.forEach((t) => {
    lines.push(
      `${t.date} | ${t.type.toUpperCase()} | ${t.amount} (${data.settings.currency}) | ${t.categoryOrSource}${
        t.description ? ` — ${t.description}` : ''
      }`
    );
  });

  lines.push(`\n\nSELF IMPROVEMENT (${data.improvements.length})`);
  lines.push('----------------------------------------------------');
  data.improvements.forEach((imp) => {
    lines.push(`\nDate: ${imp.date}`);
    if (imp.learnedToday) lines.push(`Learned: ${imp.learnedToday}`);
    if (imp.studyTime) lines.push(`Study time: ${imp.studyTime}`);
    if (imp.careerAction) lines.push(`Career: ${imp.careerAction}`);
    if (imp.skillPracticed) lines.push(`Skill practiced: ${imp.skillPracticed}`);
    if (imp.goodHabit) lines.push(`Good habit: ${imp.goodHabit}`);
    if (imp.personalGrowth) lines.push(`Personal growth: ${imp.personalGrowth}`);
    if (imp.comparedToYesterday) lines.push(`Compared to yesterday: ${imp.comparedToYesterday}`);
    if (imp.mistakeCorrected) lines.push(`Mistake corrected: ${imp.mistakeCorrected}`);
    if (imp.improveTomorrow) lines.push(`Improve tomorrow: ${imp.improveTomorrow}`);
  });

  lines.push(`\n\nPEOPLE & THEIR WORDS (${data.peopleNotes.length})`);
  lines.push('----------------------------------------------------');
  data.peopleNotes.forEach((p) => {
    lines.push(`\nDate: ${p.date} | Person: ${p.personName} (${p.sentiment})`);
    if (p.whatTheySaid) lines.push(`What they said: "${p.whatTheySaid}"`);
    if (p.whatHappened) lines.push(`What happened: ${p.whatHappened}`);
    if (p.howIFelt) lines.push(`How I felt: ${p.howIFelt}`);
    if (p.understood) lines.push(`Understood: ${p.understood}`);
    if (p.lessonLearned) lines.push(`Lesson: ${p.lessonLearned}`);
  });

  lines.push(`\n\nTHINGS I WILL NEVER REPEAT (${data.lifeLessons.length})`);
  lines.push('----------------------------------------------------');
  data.lifeLessons.forEach((l) => {
    lines.push(`\nDate: ${l.date}${l.isFavorite ? ' [Favourite]' : ''}`);
    if (l.whatHappened) lines.push(`What happened: ${l.whatHappened}`);
    if (l.mistakeMade) lines.push(`Mistake: ${l.mistakeMade}`);
    if (l.lessonLearned) lines.push(`Lesson: ${l.lessonLearned}`);
    if (l.neverRepeat) lines.push(`Never repeat: ${l.neverRepeat}`);
    if (l.rememberForever) lines.push(`Remember forever: ${l.rememberForever}`);
    if (l.promiseToSelf) lines.push(`Promise to myself: ${l.promiseToSelf}`);
  });

  lines.push(`\n\nTHINGS I LEARNED FROM PEOPLE (${data.learnedFromPeople.length})`);
  lines.push('----------------------------------------------------');
  data.learnedFromPeople.forEach((item) => {
    lines.push(`\nDate: ${item.date} | From: ${item.personOrContext}${item.isFavorite ? ' [Favourite]' : ''}`);
    if (item.observation) lines.push(`Observation: ${item.observation}`);
    if (item.lesson) lines.push(`Lesson: ${item.lesson}`);
  });

  lines.push(`\n\nDAILY REFLECTIONS (${data.reflections.length})`);
  lines.push('----------------------------------------------------');
  data.reflections.forEach((r) => {
    lines.push(`\nDate: ${r.date} | Good day? ${r.wasGoodDay}`);
    if (r.bestThing) lines.push(`Best thing: ${r.bestThing}`);
    if (r.madeUnhappy) lines.push(`Made unhappy: ${r.madeUnhappy}`);
    if (r.achievedToday) lines.push(`Achieved: ${r.achievedToday}`);
    if (r.learnedToday) lines.push(`Learned: ${r.learnedToday}`);
    if (r.doneBetter) lines.push(`Could do better: ${r.doneBetter}`);
    if (r.gratefulFor) lines.push(`Grateful for: ${r.gratefulFor}`);
    if (r.betterTomorrow) lines.push(`Tomorrow's focus: ${r.betterTomorrow}`);
  });

  lines.push(`\n\nPERSONAL REMINDERS (${data.reminders.length})`);
  lines.push('----------------------------------------------------');
  data.reminders.forEach((rem) => {
    lines.push(`[${rem.completed ? 'x' : ' '}] ${rem.date} — ${rem.title}${rem.note ? ` (${rem.note})` : ''}`);
  });

  return lines.join('\n');
}
