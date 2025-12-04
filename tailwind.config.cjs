/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./index.html",
  ],
  theme: {
    extend: {
      colors: {
        // Northeastern Official Colors
        neuRed: '#D41B2C',
        neuBlack: '#000000',
        neuDark: '#333333',
        neuGray: '#F2F2F2',
        neuLight: '#FAFAFA',
      },
      fontFamily: {
        sans: ['Lato', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      },
      boxShadow: {
        'neu': '0 4px 6px -1px rgba(212, 27, 44, 0.1), 0 2px 4px -1px rgba(212, 27, 44, 0.06)',
      }
    },
  },
  plugins: [],
}

