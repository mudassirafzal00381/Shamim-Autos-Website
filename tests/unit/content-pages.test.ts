import { describe, expect, it } from 'vitest';
import { prepareArticle, splitArticle } from '@/lib/article';
import { ABOUT_DEFAULTS, aboutSchema, PAGES_DEFAULTS, pagesSchema } from '@/lib/content';
import { hasHours, NO_HOURS, openState, type WeekHours } from '@/lib/opening-hours';
import { weekHoursSchema } from '@/schemas/opening-hours';
import { contactSchema } from '@/schemas/contact';
import { article } from '../../prisma/content-seed';

// Monday to Saturday, 10 to 7. Sunday closed.
const WEEK: WeekHours = NO_HOURS.map((day, index) => (index === 0 ? day : { open: '10:00', close: '19:00' }));
/** Thursday 24 December 2026 at this time in Pakistan (UTC+5). */
const thursday = (time: string) => new Date(`2026-12-24T${time}:00+05:00`);

describe('opening hours', () => {
  it('is open from the first minute to the last, in Pakistan time', () => {
    expect(openState(WEEK, [], thursday('09:59')).open).toBe(false);
    expect(openState(WEEK, [], thursday('10:00')).open).toBe(true);
    expect(openState(WEEK, [], thursday('18:59')).open).toBe(true);
    expect(openState(WEEK, [], thursday('19:00')).open).toBe(false);
  });

  it('is closed on a day staff have blocked', () => {
    expect(openState(WEEK, ['2026-12-24'], thursday('12:00')).open).toBe(false);
  });

  it('says when it opens next', () => {
    const state = openState(WEEK, [], new Date('2026-12-26T20:00:00+05:00'));
    expect(state).toMatchObject({ open: false });
    // Saturday evening: Sunday is closed, so Monday is next.
    expect(!state.open && state.next).toMatch(/Monday/);
  });

  it('refuses half a day and a day that ends before it starts', () => {
    const with1 = (day: { open: string; close: string }) => NO_HOURS.map((old, i) => (i === 1 ? day : old));
    expect(weekHoursSchema.safeParse(with1({ open: '10:00', close: '' })).success).toBe(false);
    expect(weekHoursSchema.safeParse(with1({ open: '19:00', close: '10:00' })).success).toBe(false);
    expect(hasHours(NO_HOURS)).toBe(false);
  });
});

describe('articles', () => {
  const doc = article('Intro\n## One\ntext\n## Two\n- a\n- b\n## One\nend');

  it('gives every heading its own address', () => {
    const { headings, minutes } = prepareArticle(doc);
    expect(headings.map((item) => item.text)).toEqual(['One', 'Two', 'One']);
    expect(new Set(headings.map((item) => item.id)).size).toBe(3);
    expect(minutes).toBe(1);
  });

  it('puts the products before a heading and loses nothing', () => {
    const { content } = prepareArticle(doc);
    const [start, rest] = splitArticle(content);
    expect([...start, ...rest]).toEqual(content);
  });

  it('copes with an empty article', () => {
    expect(prepareArticle(null).headings).toEqual([]);
  });
});

describe('content shapes', () => {
  it('fills gaps in saved content', () => {
    expect(pagesSchema.parse({ faq: { title: 'Help', text: '' } })).toEqual({
      ...PAGES_DEFAULTS,
      faq: { title: 'Help', text: '' },
    });
    // Content saved before the new About fields existed still opens.
    const old = aboutSchema.parse({ intro: 'Hello', sections: [], timeline: [] });
    expect(old.headline).toBe(ABOUT_DEFAULTS.headline);
    expect(old.team).toEqual([]);
  });

  it('checks the contact form', () => {
    const good = {
      name: 'Ali Khan',
      phone: '0333-1234567',
      email: '',
      topic: 'part',
      message: 'Do you have brake pads for a 2018 Civic?',
      website: '',
    };
    expect(contactSchema.safeParse(good).success).toBe(true);
    for (const bad of [{ phone: '123' }, { email: 'nope' }, { message: '' }, { topic: 'x' }, { name: '' }])
      expect(contactSchema.safeParse({ ...good, ...bad }).success, JSON.stringify(bad)).toBe(false);
  });
});
