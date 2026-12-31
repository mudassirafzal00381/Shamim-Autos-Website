import { describe, expect, it } from 'vitest';
import { addDays, pakistanDay, pakistanTime, startOfDay, weekdayOf } from '@/lib/days';
import { ENDINGS, onlineData, onlineText, TEXT } from '../../prisma/online-only-text';

describe('texts of the shop from before it sold online only', () => {
  it('changes a first text and leaves alone what staff wrote', () => {
    const [before, after] = TEXT[0]!;
    expect(onlineText(before)).toBe(after);
    expect(onlineText('Fitted by Ali. Book a visit.')).toBe('Fitted by Ali. Book a visit.');
    expect(onlineData({ hero: { title: before }, other: ['Our words', 3] })).toEqual({
      hero: { title: after },
      other: ['Our words', 3],
    });
  });

  it('is safe to run twice, and no new text sells a service', () => {
    for (const [, after] of [...TEXT, ...ENDINGS]) {
      expect(onlineText(after)).toBe(after);
      expect(after).not.toMatch(/workshop|\bbook(ing)?\b|lathe|installation/i);
    }
  });
});

describe('days in Pakistan', () => {
  it('starts a day five hours before London', () => {
    expect(startOfDay('2026-12-28').toISOString()).toBe('2026-12-27T19:00:00.000Z');
    expect(pakistanDay(new Date('2026-12-27T18:59:00Z'))).toBe('2026-12-27');
    expect(pakistanDay(new Date('2026-12-27T19:00:00Z'))).toBe('2026-12-28');
    expect(pakistanTime(new Date('2026-12-27T19:30:00Z'))).toBe('00:30');
  });
  it('counts over the end of a year', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(weekdayOf('2027-01-01')).toBe(5);
  });
});
