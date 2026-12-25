import { describe, expect, it } from 'vitest';
import { normalizeMobile } from '@/lib/phone';

describe('Pakistani mobile numbers', () => {
  it('reads every usual way to write one', () => {
    for (const written of [
      '03336021857',
      '0333-6021857',
      ' 0333 602 1857 ',
      '333 6021857',
      '+92 333 6021857',
      '0092-333-6021857',
      '923336021857',
      // People often keep the zero after the country code.
      '+92 (0)333 6021857',
      '+92 0333 6021857',
      '0092 0333 6021857',
    ])
      expect(normalizeMobile(written), written).toBe('03336021857');
  });

  it('refuses everything else', () => {
    for (const written of [
      '',
      '0333',
      '0333602185',
      '033360218570',
      '042 35761234',
      '+1 333 602 1857',
      '+91 98765 43210',
      '0333602185a',
      'call 0333 6021857',
      '00000000000',
      "0333'; DROP TABLE",
    ])
      expect(normalizeMobile(written), written).toBeNull();
  });

  it('does not mistake an email with a number in it for a mobile number', () =>
    expect(normalizeMobile('ali03001234567@example.com')).toBeNull());
});
