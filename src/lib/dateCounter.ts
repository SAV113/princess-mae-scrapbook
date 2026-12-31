export interface RelationshipDuration {
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isFuture: boolean;
}

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function addCalendarMonths(base: Date, monthsToAdd: number): Date {
  const totalMonths = base.getFullYear() * 12 + base.getMonth() + monthsToAdd;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = ((totalMonths % 12) + 12) % 12;
  const clampedDay = Math.min(base.getDate(), daysInMonth(targetYear, targetMonth));

  return new Date(
    targetYear,
    targetMonth,
    clampedDay,
    base.getHours(),
    base.getMinutes(),
    base.getSeconds(),
    base.getMilliseconds(),
  );
}

export function parseLocalDateIso(isoDate: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    const now = new Date();
    return new Date(now.getFullYear(), 10, 21, 0, 0, 0, 0);
  }
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  return new Date(year, monthIndex, day, 0, 0, 0, 0);
}

function toWallClockUtcMs(date: Date): number {
  return Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds(),
  );
}

export function calculateRelationshipDuration(
  startDateIso: string,
  now: Date = new Date(),
): RelationshipDuration {
  const start = parseLocalDateIso(startDateIso);
  const nowUtc = toWallClockUtcMs(now);
  const startUtc = toWallClockUtcMs(start);

  if (nowUtc < startUtc) {
    return {
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isFuture: true,
    };
  }

  let months =
    (now.getFullYear() - start.getFullYear()) * 12 +
    (now.getMonth() - start.getMonth());

  let anchor = addCalendarMonths(start, months);
  if (toWallClockUtcMs(anchor) > nowUtc) {
    months = Math.max(0, months - 1);
    anchor = addCalendarMonths(start, months);
  }

  let remainingMs = Math.max(0, nowUtc - toWallClockUtcMs(anchor));

  const MS_PER_SECOND = 1000;
  const MS_PER_MINUTE = 60 * MS_PER_SECOND;
  const MS_PER_HOUR = 60 * MS_PER_MINUTE;
  const MS_PER_DAY = 24 * MS_PER_HOUR;

  const days = Math.floor(remainingMs / MS_PER_DAY);
  remainingMs %= MS_PER_DAY;

  const hours = Math.floor(remainingMs / MS_PER_HOUR);
  remainingMs %= MS_PER_HOUR;

  const minutes = Math.floor(remainingMs / MS_PER_MINUTE);
  remainingMs %= MS_PER_MINUTE;

  const seconds = Math.floor(remainingMs / MS_PER_SECOND);

  return {
    months,
    days,
    hours,
    minutes,
    seconds,
    isFuture: false,
  };
}

export function formatReadableDate(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return dateStr;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}
