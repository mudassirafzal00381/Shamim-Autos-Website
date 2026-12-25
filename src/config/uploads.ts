/** Photos a customer can send with a quote request. */
export const MAX_QUOTE_PHOTOS = 5;
/** Photos a customer can add to a review. */
export const MAX_REVIEW_PHOTOS = 3;

/** What customers and staff may upload. The server looks at the file's contents, never at its name. */
export const PICTURE_TYPES = 'image/jpeg,image/png,image/webp';
export const MAX_PICTURE_BYTES = 5 * 1024 * 1024;
/** Vercel refuses requests over 4.5 MB, so files that go through our own address stop at 4 MB. */
export const MAX_PROOF_BYTES = 4 * 1024 * 1024;
