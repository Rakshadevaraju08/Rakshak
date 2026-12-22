import type { Config } from 'tailwindcss';
import rakshak from './src/shared/styles/tailwind.preset';

export default {
  presets: [rakshak],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
} satisfies Config;
