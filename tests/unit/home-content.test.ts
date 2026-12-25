import { describe, expect, it } from 'vitest';
import { HOME_DEFAULTS, HOME_SECTIONS, homeSchema } from '@/lib/content';
import { storeSchema } from '@/schemas/admin-settings';

/** What Phase 6 saved: no icons, panels, section headings, story or WebM address. */
const SAVED_BEFORE = {
  hero: {
    line1: 'Our own headline',
    line2: '',
    text: '',
    primaryLabel: 'Shop',
    primaryHref: '/shop',
    whatsappLabel: '',
    videoUrl: '',
    posterUrl: '',
  },
  trust: [{ title: 'Cash on Delivery', text: '' }],
  featuredCategoryIds: ['a'],
  counters: [{ value: '15,000', suffix: '+', label: 'Parts in stock' }],
  brands: [],
  finalCta: { headline: 'Call us', text: '', buttonLabel: '', buttonHref: '' },
};

describe('home page content', () => {
  it('keeps content saved before the new sections existed', () => {
    const home = homeSchema.parse(SAVED_BEFORE);
    expect(home.hero.line1).toBe('Our own headline');
    expect(home.counters).toHaveLength(1);
    expect(home.trust[0]!.icon).toBe('genuine');
    expect(home.worlds.decoration.title).toBe('Decoration');
    expect(Object.keys(home.sections)).toEqual(Object.keys(HOME_SECTIONS));
    expect(home.sections.lookbook.show).toBe(true);
  });

  it('starts without numbers or reviews nobody has confirmed', () => {
    expect(HOME_DEFAULTS.counters).toEqual([]);
    expect(HOME_DEFAULTS.brands).toEqual([]);
  });

  it('refuses unsafe picture and link addresses', () => {
    const bad = (hero: object) =>
      homeSchema.safeParse({ ...SAVED_BEFORE, hero: { ...SAVED_BEFORE.hero, ...hero } }).success;
    expect(bad({ webmUrl: 'javascript:alert(1)' })).toBe(false);
    expect(bad({ primaryHref: '//evil.example' })).toBe(false);
    expect(bad({ webmUrl: 'https://res.cloudinary.com/x/hero.webm' })).toBe(true);
  });

  it('checks the opening year and the Google rating', () => {
    const { establishedYear, googleRating } = storeSchema.shape;
    expect(establishedYear.safeParse('1998').success).toBe(true);
    expect(establishedYear.safeParse('').success).toBe(true);
    expect(establishedYear.safeParse('98').success).toBe(false);
    expect(googleRating.safeParse('4.8').success).toBe(true);
    expect(googleRating.safeParse('5.1').success).toBe(false);
  });
});
