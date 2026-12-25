/** Urdu and Arabic keyboards type their own digits. */
const westernDigits = (text: string) =>
  text.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) & 0xf));

/**
 * "+92 333-602 1857", "+92 (0)333...", "0092..." and "333 6021857" all become "03336021857". Null when it is not a
 * Pakistani mobile, and for anything with letters: an email address can hold a mobile number too.
 */
export function normalizeMobile(input: string): string | null {
  const text = westernDigits(input);
  // Invisible marks come along when a number is copied from a phone book or a chat.
  if (/[^\d\s+().\/\p{Pd}\p{Cf}]/u.test(text)) return null;
  const digits = text
    .replace(/\D/g, '')
    .replace(/^(0092|92)0?(?=3)/, '0')
    .replace(/^3(?=\d{9}$)/, '03');
  return /^03\d{9}$/.test(digits) ? digits : null;
}

/** 03336021857 → 0333-6021857 */
export const formatMobile = (mobile: string) => mobile.replace(/^(\d{4})(\d{7})$/, '$1-$2');

/** For wa.me links: 03336021857 → 923336021857 */
export const internationalMobile = (mobile: string) => mobile.replace(/^0/, '92');
