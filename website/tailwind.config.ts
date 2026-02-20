import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        surface: '#1e293b',
        border: '#334155',
        muted: '#94a3b8',
        accent: '#3b82f6',
        good: '#22c55e',
        warning: '#eab308',
        bad: '#ef4444',
      },
    },
  },
  plugins: [],
};

export default config;
