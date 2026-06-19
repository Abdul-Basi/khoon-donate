/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          red: '#C0392B',
          dark: '#7F0000',
        },
        background: {
          white: '#FFFFFF',
          tinted: '#FFF5F5',
        },
        text: {
          dark: '#2C3E50',
        },
        status: {
          available: '#27AE60',
          unavailable: '#E67E22',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}