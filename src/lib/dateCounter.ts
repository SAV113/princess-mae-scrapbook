export interface RelationshipDuration {
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isFuture: boolean;
}

export const PH_TIME_ZONE = 'Asia/Manila';
const PH_OFFSET_MS = 8 * 60 * 60 * 1000;

export interface PhDateParts {
  year: number;
  monthIndex: number; // 0-11
  day: number;
  hours: number;
  minutes: number;
  seconds: number;
  wallClockUtcMs: number;
}

export function getPhilippinesDateParts(instant: Date = new Date()): PhDateParts {
  const shifted = new Date(instant.getTime() + PH_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    monthIndex: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
    hours: shifted.getUTCHours(),
    minutes: shifted.getUTCMinutes(),
    seconds: shifted.getUTCSeconds(),
    wallClockUtcMs: shifted.getTime(),
  };
}

export function getPhilippinesTodayIso(instant: Date = new Date()): string {
  const { year, monthIndex, day } = getPhilippinesDateParts(instant);
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function formatPhilippinesClock(instant: Date = new Date()): string {
  return instant.toLocaleTimeString('en-US', {
    timeZone: PH_TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

function addCalendarMonthsWallMs(
  baseYear: number,
  baseMonthIndex: number,
  baseDay: number,
  monthsToAdd: number,
): number {
  const totalMonths = baseYear * 12 + baseMonthIndex + monthsToAdd;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = ((totalMonths % 12) + 12) % 12;
  const clampedDay = Math.min(baseDay, daysInMonth(targetYear, targetMonth));
  return Date.UTC(targetYear, targetMonth, clampedDay, 0, 0, 0, 0);
}

function parseDateIsoParts(
  isoDate: string,
  fallbackNow: Date,
): { year: number; monthIndex: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    const phNow = getPhilippinesDateParts(fallbackNow);
    return { year: phNow.year, monthIndex: 10, day: 21 };
  }
  return {
    year: Number(match[1]),
    monthIndex: Number(match[2]) - 1,
    day: Number(match[3]),
  };
}

export function calculateRelationshipDuration(
  startDateIso: string,
  now: Date = new Date(),
): RelationshipDuration {
  const start = parseDateIsoParts(startDateIso, now);
  const phNow = getPhilippinesDateParts(now);

  const startWallMs = Date.UTC(start.year, start.monthIndex, start.day, 0, 0, 0, 0);
  const nowWallMs = phNow.wallClockUtcMs;

  if (nowWallMs < startWallMs) {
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
    (phNow.year - start.year) * 12 +
    (phNow.monthIndex - start.monthIndex);

  let anchorWallMs = addCalendarMonthsWallMs(start.year, start.monthIndex, start.day, months);
  if (anchorWallMs > nowWallMs) {
    months = Math.max(0, months - 1);
    anchorWallMs = addCalendarMonthsWallMs(start.year, start.monthIndex, start.day, months);
  }

  let remainingMs = Math.max(0, nowWallMs - anchorWallMs);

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
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0));
  return date.toLocaleDateString('en-US', {
    timeZone: PH_TIME_ZONE,
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}
