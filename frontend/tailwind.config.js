/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#EEF5FA',
          100: '#D8E7F3',
          200: '#B0CFE7',
          500: '#0B4F7A',
          600: '#0B4F7A',
          700: '#07365B',
          800: '#052946',
          900: '#041C32',
          950: '#021221',
          DEFAULT: '#07365B',
        },
        mdorange: {
          50: '#FFF6ED',
          100: '#FFE8D1',
          200: '#FFD0A3',
          400: '#FF9B38',
          500: '#F58220',
          600: '#DC6B0C',
          700: '#B85506',
          DEFAULT: '#F58220',
        },
        brand: {
          50: '#FFF6ED',
          100: '#FFE8D1',
          500: '#F58220',
          600: '#07365B',
          700: '#052946',
        },
        surface: '#F4F7FA',
        ink: '#172B3A',
        slate: {
          850: '#0A253D',
          950: '#041C32',
        },
      },
    },
  },
  plugins: [],
};
