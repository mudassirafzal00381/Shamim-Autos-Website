import localFont from 'next/font/local';

// Trimmed copies of Saira, Inter and JetBrains Mono, cut to the weights and widths the
// design uses (about 120 KB instead of 300 KB). Ranges and how to widen them: scripts/trim-fonts.py.
const saira = localFont({
  src: [
    { path: '../fonts/saira.woff2', weight: '600 800', style: 'normal' },
    { path: '../fonts/saira-italic.woff2', weight: '800 900', style: 'italic' },
  ],
  declarations: [{ prop: 'font-stretch', value: '100% 112%' }],
  variable: '--font-saira',
  display: 'swap',
  // Our own stand-in, in typography.css: Next makes one for both files, too narrow for the italic.
  adjustFontFallback: false,
  fallback: ['SairaStandIn', 'SairaStandInRobotoBold', 'SairaStandInRoboto', 'Arial', 'sans-serif'],
});
const inter = localFont({
  src: '../fonts/inter.woff2',
  weight: '400 700',
  variable: '--font-inter',
  display: 'swap',
  // Next's own stand-in is made of Arial, which Android and Linux don't have: these two take over there.
  fallback: ['InterStandIn', 'InterStandInRoboto', 'Arial', 'sans-serif'],
});
const jetbrains = localFont({
  src: '../fonts/jetbrains-mono.woff2',
  weight: '400 700',
  variable: '--font-jetbrains',
  display: 'swap',
  preload: false,
  // Next's own stand-in is a widened Arial: labels in capitals came out too wide, wrapped, and
  // the page jumped when the real font arrived. These are all 0.6em wide, like JetBrains Mono.
  adjustFontFallback: false,
  fallback: ['ui-monospace', 'Menlo', 'Roboto Mono', 'Courier New', 'monospace'],
});

/** For the <html> element: the type scale reads its fonts from these variables. */
export const fontVariables = `${saira.variable} ${inter.variable} ${jetbrains.variable}`;
