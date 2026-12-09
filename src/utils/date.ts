export function toLocalISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayISO(): string {
  return toLocalISODate(new Date());
}

export function getYesterdayISO(fromDateISO?: string): string {
  const base = fromDateISO ? parseLocalISODate(fromDateISO) : new Date();
  const prev = new Date(base.getFullYear(), base.getMonth(), base.getDate() - 1);
  return toLocalISODate(prev);
}

export function parseLocalISODate(dateISO: string): Date {
  const [y, m, d] = dateISO.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function getMonthPrefix(dateISO: string): string {
  return dateISO.slice(0, 7);
}

export function formatFullDate(dateISO: string): string {
  if (!dateISO) return '';
  const date = parseLocalISODate(dateISO);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatShortDate(dateISO: string): string {
  if (!dateISO) return '';
  const date = parseLocalISODate(dateISO);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDayName(dateISO: string): string {
  if (!dateISO) return '';
  const date = parseLocalISODate(dateISO);
  return date.toLocaleDateString('en-US', { weekday: 'long' });
}

export function formatTimeStamp(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export interface CalendarCell {
  dateISO: string;
  day: number;
  inCurrentMonth: boolean;
}

export function getCalendarGrid(year: number, monthIndex: number): CalendarCell[] {
  const firstDay = new Date(year, monthIndex, 1);
  const startWeekday = firstDay.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, monthIndex, 0).getDate();

  const cells: CalendarCell[] = [];

  for (let i = startWeekday - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    const d = new Date(year, monthIndex - 1, day);
    cells.push({
      dateISO: toLocalISODate(d),
      day,
      inCurrentMonth: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, monthIndex, day);
    cells.push({
      dateISO: toLocalISODate(d),
      day,
      inCurrentMonth: true,
    });
  }

  const remaining = 42 - cells.length;
  for (let day = 1; day <= remaining; day++) {
    const d = new Date(year, monthIndex + 1, day);
    cells.push({
      dateISO: toLocalISODate(d),
      day,
      inCurrentMonth: false,
    });
  }

  return cells;
}
