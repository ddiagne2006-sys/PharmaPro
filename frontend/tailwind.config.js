/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1B2B27',
        pine: {
          50: '#EAF3F0',
          100: '#CFE4DD',
          300: '#7FB5A5',
          500: '#2C8971',
          600: '#1C7A5F',
          700: '#0F6E5C',
          900: '#0A3F35',
        },
        clay: {
          400: '#E8A33D',
          500: '#D98C1F',
        },
        alert: {
          low: '#C24B3F',
        },
        paper: '#F7F8F5',
        line: '#E2E6E2',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      borderRadius: {
        sm: '4px',
        md: '8px',
      },
    },
  },
  plugins: [],
};
