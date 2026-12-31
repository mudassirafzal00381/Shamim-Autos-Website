// Calendar dates in Pakistan, as pure functions. All dates are Pakistan dates ("2026-12-24"). Pakistan has no daylight saving, so the offset is always five hours.

const OFFSET_MS = 5 * 60 * 60 * 1000;
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

/** A Pakistan calendar date, "YYYY-MM-DD". */
export type Day = string;

export const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** The Pakistan date of a moment. */
export const pakistanDay = (moment: Date): Day =>
  new Date(moment.getTime() + OFFSET_MS).toISOString().slice(0, 10);

/** Midnight at the start of a Pakistan date, as a real moment. */
export const startOfDay = (day: Day): Date => new Date(Date.parse(`${day}T00:00:00Z`) - OFFSET_MS);

export const addDays = (day: Day, days: number): Day =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);

export const weekdayOf = (day: Day) => new Date(`${day}T00:00:00Z`).getUTCDay();

/** "14:30", Pakistan time. */
export const pakistanTime = (moment: Date) =>
  new Date(moment.getTime() + OFFSET_MS).toISOString().slice(11, 16);
