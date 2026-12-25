/** A hint only, set beside the real session cookie, so stored pages can skip asking the server for guests. */
export const isSignedIn = () => document.cookie.split('; ').includes('sa-account=1');
