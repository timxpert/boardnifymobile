/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: 'rgb(var(--primary))',
        background: '#FFFFFF',
        softBg: '#F5F4FF',
        border: '#E5E0FF',
        darkText: '#1A1035',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      screens: {
        'mobile': '430px',
      }
    },
  },
  plugins: [],
}
