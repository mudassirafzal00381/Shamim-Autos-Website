// Runs in the browser before the rest of the app. Zod would otherwise try to generate code to check forms
// faster. The security headers block that, and the browser would report it as a problem on every form page.
// Set by name, so that Zod itself is not loaded on pages without a form.
(globalThis as { __zod_globalConfig?: { jitless?: boolean } }).__zod_globalConfig = { jitless: true };
