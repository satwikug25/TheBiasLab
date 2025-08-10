
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef9ff',
          100: '#d8f1ff',
          200: '#b5e5ff',
          300: '#83d3ff',
          400: '#47bbff',
          500: '#199dff',
          600: '#0879db',
          700: '#075fb0',
          800: '#0a4d8c',
          900: '#0e416f'
        }
      },
      boxShadow: {
        soft: '0 8px 30px rgba(0,0,0,0.10)'
      },
      backdropBlur: {
        xs: '2px'
      }
    },
  },
  plugins: [],
}
