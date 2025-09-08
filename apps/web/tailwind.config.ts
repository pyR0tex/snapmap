import type { Config } from 'tailwindcss';
import { heroui } from '@heroui/theme';
import path from 'path';

const config: Config = {
  content: [
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    path.join(
      path.dirname(require.resolve('@heroui/theme/package.json')),
      'dist/**/*.{js,ts,jsx,tsx}',
    ),
  ],
  theme: {
    extend: {},
  },
  darkMode: 'class',
  plugins: [heroui()],
};

export default config;
