import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        forest: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#2d6a4f',
          800: '#1b4332',
          900: '#081c15',
          950: '#040d0a',
        },
        leaf: '#2d6a4f',
        sand: '#f8faf8',
        emeraldAccent: {
          DEFAULT: '#40916c',
          light: '#52b788',
          dark: '#1b4332',
        },
        surfaceAlt: '#f8faf9',
        sage: '#e9f0eb',
      },
      maxWidth: {
        container: '1240px',
      },
    },
  },
  plugins: [],
}

export default config

