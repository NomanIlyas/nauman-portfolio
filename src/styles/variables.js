import { css } from 'styled-components';

/**
 * Palette mapped from brittanychiang.com (current site) measured values:
 * bg slate-900 #0f172a, headings slate-200 #e2e8f0, body slate-400 #94a3b8,
 * muted slate-500 #64748b, accent teal-300 #5eead4, chips teal-400/10,
 * card hover slate-800/50, spotlight blue-700/15 @ 600px.
 */
const variables = css`
  :root {
    --dark-navy: #020617; /* slate-950 */
    --navy: #0f172a; /* slate-900 — page background */
    --light-navy: #1e293b; /* slate-800 — cards / menu / surfaces */
    --lightest-navy: #334155; /* slate-700 — borders / selection fallback */
    --navy-shadow: rgba(2, 6, 23, 0.7);
    --dark-slate: #475569; /* slate-600 — inactive nav line / scrollbar */
    --slate: #94a3b8; /* slate-400 — body text */
    --light-slate: #cbd5e1; /* slate-300 */
    --lightest-slate: #e2e8f0; /* slate-200 — headings / active nav */
    --white: #f8fafc; /* slate-50 */
    --green: #5eead4; /* teal-300 — accent */
    --green-tint: rgba(45, 212, 191, 0.1); /* teal-400/10 — chips */
    --pink: #f472b6;
    --blue: #38bdf8;

    /* Brittany Chiang selection */
    --selection-bg: #5eead4;
    --selection-text: #134e4a; /* teal-900 */

    /* Card hover (slate-800/50) */
    --card-hover: rgba(30, 41, 59, 0.5);

    /* Header glass */
    --nav-bg: rgba(15, 23, 42, 0.75);

    /* Cursor spotlight: blue-700 @ 15%, 600px */
    --spotlight-color: rgba(29, 78, 216, 0.15);
    --spotlight-size: 600px;

    --font-sans: 'Calibre', 'Inter', 'San Francisco', 'SF Pro Text', -apple-system, system-ui,
      sans-serif;
    --font-mono: 'SF Mono', 'Fira Code', 'Fira Mono', 'Roboto Mono', monospace;

    --fz-xxs: 12px;
    --fz-xs: 13px;
    --fz-sm: 14px;
    --fz-md: 16px;
    --fz-lg: 18px;
    --fz-xl: 20px;
    --fz-xxl: 22px;
    --fz-heading: 32px;

    --border-radius: 4px;
    --nav-height: 100px;
    --nav-scroll-height: 70px;

    --tab-height: 42px;
    --tab-width: 120px;

    --easing: cubic-bezier(0.645, 0.045, 0.355, 1);
    --transition: all 0.25s cubic-bezier(0.645, 0.045, 0.355, 1);

    --hamburger-width: 30px;

    --ham-before: top 0.1s ease-in 0.25s, opacity 0.1s ease-in;
    --ham-before-active: top 0.1s ease-out, opacity 0.1s ease-out 0.12s;
    --ham-after: bottom 0.1s ease-in 0.25s, transform 0.22s cubic-bezier(0.55, 0.055, 0.675, 0.19);
    --ham-after-active: bottom 0.1s ease-out,
      transform 0.22s cubic-bezier(0.215, 0.61, 0.355, 1) 0.12s;
  }
`;

export default variables;
