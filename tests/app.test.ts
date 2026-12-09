import test from 'node:test';
import assert from 'node:assert/strict';
import { computeMoneySummary } from '../src/utils/calculations.ts';
import { formatMoney } from '../src/utils/currency.ts';
import {
  formatFullDate,
  getCalendarGrid,
  getMonthPrefix,
  getYesterdayISO,
  toLocalISODate,
} from '../src/utils/date.ts';
import { hashPasscode } from '../src/utils/crypto.ts';
import {
  buildReadableTextExport,
  createEmptyAppData,
  loadFromLocalStorage,
  normalizeAppData,
  saveToLocalStorage,
} from '../src/utils/storage.ts';
import { getQuoteForDate } from '../src/data/quotes.ts';
import { compareSemver, getCurrentAppVersion } from '../src/utils/ota.ts';
import type { Transaction } from '../src/types/index.ts';

test('date helpers format and compute local dates accurately', () => {
  const sample = new Date(2026, 11, 9); // Dec 9, 2026 local
  assert.equal(toLocalISODate(sample), '2026-12-09');
  assert.equal(getYesterdayISO('2026-12-09'), '2026-12-08');
  assert.equal(getYesterdayISO('2026-01-01'), '2025-12-31');
  assert.equal(getMonthPrefix('2026-12-09'), '2026-12');
  assert.match(formatFullDate('2026-12-09'), /Wednesday, December 9, 2026/);

  const grid = getCalendarGrid(2026, 11);
  assert.equal(grid.length, 42);
  const decDays = grid.filter((c) => c.inCurrentMonth);
  assert.equal(decDays.length, 31);
  assert.equal(decDays[0].dateISO, '2026-12-01');
  assert.equal(decDays[30].dateISO, '2026-12-31');
});

test('currency formatting defaults to Indian Rupees and handles negatives', () => {
  assert.equal(formatMoney(1500, 'INR'), '₹1,500');
  assert.equal(formatMoney(125000, 'INR'), '₹1,25,000');
  assert.equal(formatMoney(-350.5, 'INR'), '-₹350.50');
  assert.equal(formatMoney(42, 'USD'), '$42');
});

test('computeMoneySummary calculates today and monthly income, expenses, and remaining balance', () => {
  const transactions: Transaction[] = [
    {
      id: '1',
      type: 'income',
      amount: 1500,
      categoryOrSource: 'Freelance',
      date: '2026-12-09',
      description: 'Design work',
      createdAt: '2026-12-09T10:00:00Z',
      updatedAt: '2026-12-09T10:00:00Z',
    },
    {
      id: '2',
      type: 'expense',
      amount: 350,
      categoryOrSource: 'Food',
      date: '2026-12-09',
      description: 'Lunch',
      createdAt: '2026-12-09T13:00:00Z',
      updatedAt: '2026-12-09T13:00:00Z',
    },
    {
      id: '3',
      type: 'income',
      amount: 10000,
      categoryOrSource: 'Salary',
      date: '2026-12-01',
      description: 'Monthly',
      createdAt: '2026-12-01T09:00:00Z',
      updatedAt: '2026-12-01T09:00:00Z',
    },
    {
      id: '4',
      type: 'expense',
      amount: 2000,
      categoryOrSource: 'Travel',
      date: '2026-12-05',
      description: 'Train ticket',
      createdAt: '2026-12-05T09:00:00Z',
      updatedAt: '2026-12-05T09:00:00Z',
    },
    {
      id: '5',
      type: 'expense',
      amount: 5000,
      categoryOrSource: 'Shopping',
      date: '2026-11-28',
      description: 'Last month',
      createdAt: '2026-11-28T09:00:00Z',
      updatedAt: '2026-11-28T09:00:00Z',
    },
  ];

  const summary = computeMoneySummary(transactions, '2026-12-09');
  assert.equal(summary.dayIncome, 1500);
  assert.equal(summary.dayExpenses, 350);
  assert.equal(summary.dayBalance, 1150);
  assert.equal(summary.dayIncomeCount, 1);
  assert.equal(summary.dayExpenseCount, 1);
  assert.equal(summary.monthIncome, 11500);
  assert.equal(summary.monthExpenses, 2350);
  assert.equal(summary.monthBalance, 9150);

  const empty = computeMoneySummary([], '2026-12-09');
  assert.equal(empty.dayBalance, 0);
  assert.equal(empty.monthBalance, 0);
});

test('hashPasscode produces consistent SHA-256 hex digests', async () => {
  const h1 = await hashPasscode('2468');
  const h2 = await hashPasscode('2468');
  const h3 = await hashPasscode('1357');
  assert.equal(h1.length, 64);
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
});

test('storage persistence, normalization, and readable text export preserve all records', () => {
  const store = new Map<string, string>();
  (globalThis as unknown as { localStorage: Storage }).localStorage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (k: string) => store.get(k) ?? null,
    key: (idx: number) => Array.from(store.keys())[idx] ?? null,
    removeItem: (k: string) => {
      store.delete(k);
    },
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
  };

  const data = createEmptyAppData();
  data.settings.profileName = 'Arya';
  data.journals.push({
    id: 'j1',
    date: '2026-12-09',
    howWasDay: 'Peaceful',
    whatHappened: 'Finished building It’s me',
    madeHappy: 'Clean design',
    madeSad: '',
    thinkingAbout: 'Future plans',
    feelingRightNow: 'Calm',
    bestMoment: 'Evening tea',
    otherThoughts: '',
    createdAt: '2026-12-09T18:00:00Z',
    updatedAt: '2026-12-09T18:00:00Z',
  });
  data.reflections.push({
    id: 'r1',
    date: '2026-12-09',
    wasGoodDay: 'Yes, it was a good day',
    bestThing: 'Stayed consistent',
    madeUnhappy: '',
    achievedToday: 'Studied DBMS',
    learnedToday: 'Indexing basics',
    doneBetter: 'Sleep earlier',
    gratefulFor: 'Family',
    betterTomorrow: 'Practice Python',
    createdAt: '2026-12-09T22:00:00Z',
    updatedAt: '2026-12-09T22:00:00Z',
  });

  saveToLocalStorage(data);
  const loaded = loadFromLocalStorage();
  assert.equal(loaded.settings.profileName, 'Arya');
  assert.equal(loaded.settings.currency, 'INR');
  assert.equal(loaded.journals.length, 1);
  assert.equal(loaded.journals[0].howWasDay, 'Peaceful');
  assert.equal(loaded.reflections.length, 1);

  const normalizedInvalid = normalizeAppData({ settings: { theme: 'unknown', currency: 'BAD' } });
  assert.equal(normalizedInvalid.settings.theme, 'light');
  assert.equal(normalizedInvalid.settings.currency, 'INR');

  const exported = buildReadableTextExport(loaded);
  assert.match(exported, /IT'S ME — MYDAY PERSONAL LIFE ARCHIVE/);
  assert.match(exported, /Finished building It’s me/);
  assert.match(exported, /Studied DBMS/);
});

test('getQuoteForDate returns a deterministic motivational quote', () => {
  const q1 = getQuoteForDate('2026-12-09');
  const q2 = getQuoteForDate('2026-12-09');
  assert.deepEqual(q1, q2);
  assert.ok(q1.text.length > 10);
});

test('OTA semver comparison detects newer remote releases accurately', () => {
  assert.equal(getCurrentAppVersion(), '1.0.0');
  assert.equal(compareSemver('1.0.1', '1.0.0'), 1);
  assert.equal(compareSemver('1.1.0', '1.0.9'), 1);
  assert.equal(compareSemver('2.0.0', '1.9.9'), 1);
  assert.equal(compareSemver('1.0.0', '1.0.0'), 0);
  assert.equal(compareSemver('1.0.0', '1.0.1'), -1);
});
