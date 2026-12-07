import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Newsreader"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ink: {
          900: '#0F172A',
          800: '#1E293B',
          700: '#334155',
        },
        paper: {
          50: '#FFFFFF',
          100: '#FAFAF9',
          200: '#F5F5F4',
          300: '#E7E5E4',
        },
      },
    },
  },
  plugins: [typography],
};
