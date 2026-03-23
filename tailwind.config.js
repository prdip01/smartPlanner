/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#f0f4ff',
          100: '#e0eaff',
          200: '#c7d7fe',
          300: '#a4bbfd',
          400: '#8197fb',
          500: '#6172f5',
          600: '#4f55eb',
          700: '#3f43d0',
          800: '#3438a8',
          900: '#2f3485',
        },
      },
    },
  },
  plugins: [],
}
