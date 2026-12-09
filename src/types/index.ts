export type SectionId =
  | 'dashboard'
  | 'journal'
  | 'money'
  | 'improvement'
  | 'people'
  | 'lessons'
  | 'reflection'
  | 'calendar'
  | 'reminders'
  | 'settings';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'JPY';

export type ExpenseCategory =
  | 'Food'
  | 'Travel'
  | 'Shopping'
  | 'Education'
  | 'Personal'
  | 'Family'
  | 'Entertainment'
  | 'Other';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food',
  'Travel',
  'Shopping',
  'Education',
  'Personal',
  'Family',
  'Entertainment',
  'Other',
];

export type Sentiment = 'positive' | 'negative' | 'neutral';

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  howWasDay: string;
  whatHappened: string;
  madeHappy: string;
  madeSad: string;
  thinkingAbout: string;
  feelingRightNow: string;
  bestMoment: string;
  otherThoughts: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  categoryOrSource: string;
  date: string; // YYYY-MM-DD
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface ImprovementEntry {
  id: string;
  date: string; // YYYY-MM-DD
  learnedToday: string;
  studyTime: string;
  careerAction: string;
  skillPracticed: string;
  goodHabit: string;
  personalGrowth: string;
  comparedToYesterday: string;
  mistakeCorrected: string;
  improveTomorrow: string;
  createdAt: string;
  updatedAt: string;
}

export interface PeopleNote {
  id: string;
  date: string; // YYYY-MM-DD
  personName: string;
  whatTheySaid: string;
  whatHappened: string;
  howIFelt: string;
  sentiment: Sentiment;
  understood: string;
  lessonLearned: string;
  createdAt: string;
  updatedAt: string;
}

export interface LifeLesson {
  id: string;
  date: string; // YYYY-MM-DD
  whatHappened: string;
  mistakeMade: string;
  lessonLearned: string;
  neverRepeat: string;
  rememberForever: string;
  promiseToSelf: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LearnedFromPerson {
  id: string;
  date: string; // YYYY-MM-DD
  personOrContext: string;
  observation: string;
  lesson: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DailyReflection {
  id: string;
  date: string; // YYYY-MM-DD
  wasGoodDay: string;
  bestThing: string;
  madeUnhappy: string;
  achievedToday: string;
  learnedToday: string;
  doneBetter: string;
  gratefulFor: string;
  betterTomorrow: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReminderItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  note: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserSettings {
  profileName: string;
  profilePhoto: string;
  theme: 'light' | 'dark';
  currency: CurrencyCode;
  pinHash: string | null;
}

export interface AppData {
  version: number;
  settings: UserSettings;
  journals: JournalEntry[];
  transactions: Transaction[];
  improvements: ImprovementEntry[];
  peopleNotes: PeopleNote[];
  lifeLessons: LifeLesson[];
  learnedFromPeople: LearnedFromPerson[];
  reflections: DailyReflection[];
  reminders: ReminderItem[];
}
