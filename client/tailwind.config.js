/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f7ff',
          100: '#dcecff',
          200: '#b9daff',
          300: '#7fc0ff',
          400: '#3fa4ff',
          500: '#1688ff',
          600: '#006fe5',
          700: '#0057b3',
          800: '#004185',
          900: '#003066'
        },
        dark: '#0f172a',
        accent: '#f97316'
      }
    }
  },
  plugins: [],
}

