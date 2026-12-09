import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToString } from 'react-dom/server';
import App from '../src/App.tsx';
import { AppProvider } from '../src/context/AppContext.tsx';
import { JournalSection } from '../src/components/journal/JournalSection.tsx';
import { MoneySection } from '../src/components/money/MoneySection.tsx';
import { ImprovementSection } from '../src/components/improvement/ImprovementSection.tsx';
import { PeopleSection } from '../src/components/people/PeopleSection.tsx';
import { LessonsSection } from '../src/components/lessons/LessonsSection.tsx';
import { ReflectionSection } from '../src/components/reflection/ReflectionSection.tsx';
import { CalendarSection } from '../src/components/calendar/CalendarSection.tsx';
import { RemindersSection } from '../src/components/reminders/RemindersSection.tsx';
import { SettingsSection } from '../src/components/settings/SettingsSection.tsx';

function installMinimalBrowserShims() {
  const store = new Map<string, string>();
  const mockLocalStorage = {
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
  (globalThis as unknown as { localStorage: Storage }).localStorage = mockLocalStorage as Storage;
  (globalThis as unknown as { window: unknown }).window = {
    scrollTo: () => {},
  };
}

test('App and all 10 sections render cleanly without runtime errors', () => {
  installMinimalBrowserShims();

  const appHtml = renderToString(React.createElement(App));
  assert.match(appHtml, /Welcome to your little world ♡/);
  assert.match(appHtml, /It&#x27;s me/);
  assert.match(appHtml, /My Daily Journal/);
  assert.match(appHtml, /Money Tracker/);
  assert.match(appHtml, /My Self Improvement/);
  assert.match(appHtml, /People &amp; Their Words/);
  assert.match(appHtml, /Things I Will Never Repeat/);
  assert.match(appHtml, /Daily Reflection/);
  assert.match(appHtml, /Calendar &amp; History/);
  assert.match(appHtml, /My Reminders/);
  assert.match(appHtml, /Settings/);
  assert.match(appHtml, /₹0/);

  const sections = [
    { name: 'JournalSection', component: JournalSection, expected: /Write About Today/ },
    { name: 'MoneySection', component: MoneySection, expected: /Total Income Today/ },
    { name: 'ImprovementSection', component: ImprovementSection, expected: /What new thing did I learn today\?/ },
    { name: 'PeopleSection', component: PeopleSection, expected: /Person&#x27;s Name/ },
    { name: 'LessonsSection', component: LessonsSection, expected: /Things I Will Never Repeat/ },
    { name: 'ReflectionSection', component: ReflectionSection, expected: /Save My Day/ },
    { name: 'CalendarSection', component: CalendarSection, expected: /Calendar &amp; My Past Days/ },
    { name: 'RemindersSection', component: RemindersSection, expected: /Study DBMS/ },
    { name: 'SettingsSection', component: SettingsSection, expected: /Over-the-Air \(OTA\) Update/ },
  ];

  for (const s of sections) {
    const html = renderToString(
      React.createElement(AppProvider, null, React.createElement(s.component))
    );
    assert.match(html, s.expected, `${s.name} did not render expected content`);
  }
});
