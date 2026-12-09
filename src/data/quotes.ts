export interface QuoteItem {
  text: string;
  author: string;
}

export const MOTIVATIONAL_QUOTES: QuoteItem[] = [
  {
    text: 'Small daily improvements over time create quiet, extraordinary change.',
    author: 'Daily Reflection',
  },
  {
    text: 'Be gentle with yourself. You are learning how to live this day for the very first time.',
    author: 'Gentle Reminder',
  },
  {
    text: 'Every honest page you write is a conversation with the person you are becoming.',
    author: 'Quiet Thoughts',
  },
  {
    text: 'Protect your peace, honor your lessons, and never stop growing at your own pace.',
    author: 'Mindful Living',
  },
  {
    text: 'You do not need to rush. Consistency in quiet moments builds a remarkable life.',
    author: 'Daily Reflection',
  },
  {
    text: 'Notice what brings you calm, remember what taught you wisdom, and carry both forward.',
    author: 'Evening Wisdom',
  },
  {
    text: 'Discipline is simply choosing what you want most for your future over what distracts you now.',
    author: 'Growth Note',
  },
  {
    text: 'Your mistakes do not define you; the promises you keep to yourself after them do.',
    author: 'Life Lesson',
  },
  {
    text: 'Clarity comes from writing things down honestly and listening to your own heart.',
    author: 'Journal Note',
  },
  {
    text: 'Take care of your mind, your money, and your time — they shape every tomorrow.',
    author: 'My Day',
  },
];

export function getQuoteForDate(dateISO: string): QuoteItem {
  let hash = 0;
  for (let i = 0; i < dateISO.length; i++) {
    hash = (hash * 31 + dateISO.charCodeAt(i)) % 100000;
  }
  return MOTIVATIONAL_QUOTES[hash % MOTIVATIONAL_QUOTES.length];
}
