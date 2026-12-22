// Copy to frontend/src/shared/styles/tailwind.preset.ts and use in tailwind.config.ts:
//   import rakshak from './src/shared/styles/tailwind.preset';
//   export default { presets: [rakshak], content: ['./index.html', './src/**/*.{ts,tsx}'] } satisfies Config;
// Assumes Tailwind v3. Do not add colours, radii or fonts in app code; add them here via PR.
import type { Config } from 'tailwindcss';

const c = (name: string) => `rgb(var(--rk-${name}) / <alpha-value>)`;

export default {
  theme: {
    extend: {
      colors: {
        rk: {
          bg: c('bg'), surface: c('surface'), raised: c('raised'), line: c('line'),
          text: c('text'), muted: c('muted'), accent: c('accent'), 'on-accent': c('on-accent'),
          sos: c('sos'),
        },
        sev: {
          critical: c('critical'), high: c('high'), medium: c('medium'),
          low: c('low'), info: c('info'),
        },
      },
      fontFamily: {
        sans: ['IBM Plex Sans', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'monospace'], // reference codes, coordinates, IDs only
      },
      borderRadius: { control: '6px', panel: '10px' },
      fontSize: {
        xs: ['12px', '16px'], sm: ['14px', '20px'], base: ['16px', '24px'],
        lg: ['20px', '28px'], xl: ['24px', '32px'], '2xl': ['32px', '40px'],
      },
      boxShadow: { overlay: '0 8px 24px rgb(0 0 0 / 0.35)' },
      spacing: { topbar: '56px', queue: '340px', detail: '380px', target: 'var(--rk-target)' }, // use min-h-target / min-w-target on every tappable control
    },
  },
} satisfies Partial<Config>;
