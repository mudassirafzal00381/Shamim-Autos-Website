import { describe, expect, it } from 'vitest';
import { isIncluded, splitAddons } from '@/lib/addons';

describe('extras a package already covers', () => {
  it('knows a new part from a cleaned one', () => {
    const includes = ['Semi-synthetic engine oil', 'New oil filter', 'Air filter cleaned'];
    expect(isIncluded(includes, 'Oil filter')).toBe(true);
    expect(isIncluded(includes, 'Air filter')).toBe(false);
    expect(isIncluded([], 'Oil filter')).toBe(false);
  });

  it('offers only the rest', () => {
    const addons = [{ name: 'Oil filter' }, { name: 'AC filter' }];
    expect(splitAddons(addons, ['New oil filter'])).toEqual({
      included: [{ name: 'Oil filter' }],
      offered: [{ name: 'AC filter' }],
    });
  });
});
