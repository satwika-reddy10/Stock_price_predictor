/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#070c14',
        surface: '#0d1520',
        'surface-hover': '#111d2e',
        border: 'rgba(99, 179, 237, 0.12)',
        accent: '#38bdf8',
        green: '#34d399',
        red: '#f87171',
      },
      fontFamily: {
        mono: ['Space Mono', 'monospace'],
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
