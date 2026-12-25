import { addDays, pakistanDay, pakistanTime, weekdayOf } from './slots';

// The shop's weekly opening hours: the lines shown in the footer and the "Open now" badge. Pure functions.

/** Pakistan times like "10:00". Both empty means closed. Closing at 00:00 means midnight. */
export type DayHours = { open: string; close: string };

/** Seven entries, Sunday first, like Date.getDay(). */
export type WeekHours = DayHours[];

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const NO_HOURS: WeekHours = WEEKDAYS.map(() => ({ open: '', close: '' }));

export const closing = (close: string) => (close === '00:00' ? '24:00' : close);

export const hasHours = (week: WeekHours) => week.some((day) => day.open);

/** "10:00" → "10 am", "21:30" → "9:30 pm" */
export function clock(value: string) {
  const [hour = 0, minute = 0] = value.split(':').map(Number);
  const twelve = hour % 12 || 12;
  return `${twelve}${minute ? `:${String(minute).padStart(2, '0')}` : ''} ${hour < 12 ? 'am' : 'pm'}`;
}

const allDay = (day: DayHours) => day.open === '00:00' && (day.close === '23:59' || day.close === '00:00');

const range = (day: DayHours) =>
  !day.open ? 'closed' : allDay(day) ? 'open 24 hours' : `${clock(day.open)} to ${clock(day.close)}`;

/** "Mon to Sat: 10 am to 9 pm", "Sunday: closed". Days next to each other with the same hours share a line. */
export function hourLines(week: WeekHours): string[] {
  if (!hasHours(week)) return [];
  const groups: { from: number; to: number; text: string }[] = [];
  for (const day of [1, 2, 3, 4, 5, 6, 0]) {
    const text = range(week[day]!);
    const last = groups.at(-1);
    if (last?.text === text) last.to = day;
    else groups.push({ from: day, to: day, text });
  }
  if (groups.length === 1) return [`Every day: ${groups[0]!.text}`];
  return groups.map(({ from, to, text }) =>
    from === to
      ? `${WEEKDAYS[from]}: ${text}`
      : `${WEEKDAYS[from]!.slice(0, 3)} to ${WEEKDAYS[to]!.slice(0, 3)}: ${text}`,
  );
}

export type OpenState = { open: true; until: string | null } | { open: false; next: string | null };

/** Whether the shop is open at `now`, and when that changes. `blocked` holds Pakistan dates it is closed. */
export function openState(week: WeekHours, blocked: readonly string[], now: Date): OpenState {
  const today = pakistanDay(now);
  const time = pakistanTime(now);
  const hours = (day: string) => {
    const found = week[weekdayOf(day)];
    return found?.open && !blocked.includes(day) ? found : null;
  };
  const current = hours(today);
  if (current && time >= current.open && time < closing(current.close))
    return { open: true, until: allDay(current) ? null : clock(current.close) };
  for (let ahead = 0; ahead <= 14; ahead++) {
    const day = addDays(today, ahead);
    const found = hours(day);
    if (!found || (ahead === 0 && time >= found.open)) continue;
    const when = ahead === 0 ? 'today' : ahead === 1 ? 'tomorrow' : WEEKDAYS[weekdayOf(day)];
    return { open: false, next: ahead < 7 ? `${when} at ${clock(found.open)}` : null };
  }
  return { open: false, next: null };
}
