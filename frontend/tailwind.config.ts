import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'monospace'],
      },
      colors: {
        accent: { DEFAULT: '#3665F3', hover: '#2B51C6' },
        neutral: { 850: '#1a1a1a', 950: '#0d0d0d' },
        ebay: {
          blue: '#3665F3',
          'blue-dark': '#2B51C6',
          yellow: '#FFCC00',
          'yellow-hover': '#E6B800',
          border: '#E5E5E5',
          footer: '#414141',
        },
      },
    },
  },
  plugins: [],
};
export default config;
