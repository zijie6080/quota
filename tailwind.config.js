/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./src/**/*.{ts,tsx,html}', './index.html', './src/popup/index.html', './src/options/index.html'],
  theme: {
    extend: {
      colors: {
        // Fixed status palette (see src/shared/quota/status.ts). Kept in sync with STATUS_COLORS.
        status: {
          normal: '#2f9e44',
          warn: '#f0b429',
          alert: '#e8590c',
          critical: '#e03131',
          exhausted: '#a51111',
          unknown: '#868e96',
        },
      },
    },
  },
  plugins: [],
};
