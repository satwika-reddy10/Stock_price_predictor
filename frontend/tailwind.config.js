/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./frontend/index.html",
    "./frontend/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        matcha: {
          50: '#F8FAF2',
          100: '#EFF4DA',
          200: '#E6ECC4',
          300: '#DEE7B0', // User primary matcha (#DEE7B0)
          400: '#C7D38D',
          500: '#ACBA6A',
          600: '#8A994B',
          700: '#697632',
          800: '#4A5420',
          900: '#2F3612',
        },
        blush: {
          50: '#FDF8F6',
          100: '#FAF0EB',
          200: '#F7D2C4', // User primary blush (#F7D2C4)
          300: '#EBB4A1',
          400: '#D9907A',
          500: '#C26A54',
          600: '#A14B36',
          700: '#7E3221',
          800: '#5A1F13',
        },
        mocha: {
          50: '#F8F6F4',
          100: '#EDE7E2',
          200: '#DCD1C8',
          300: '#C3B3A7',
          400: '#9B877A',
          500: '#756254',
          600: '#57463A',
          700: '#49372B',
          800: '#443025', // User primary mocha (#443025)
          900: '#34241B',
          950: '#211611',
        },
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['DM Sans', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'Space Mono', 'monospace'],
      },
      boxShadow: {
        '2xs': '0 1px 2px 0 rgba(68, 48, 37, 0.05)',
        'xs': '0 1px 3px 0 rgba(68, 48, 37, 0.08)',
        'soft': '0 10px 30px -10px rgba(68, 48, 37, 0.08)',
        'card': '0 18px 40px -20px rgba(68, 48, 37, 0.10)',
        'elevated': '0 24px 60px -25px rgba(68, 48, 37, 0.16)',
        'matcha-glow': '0 0 25px -5px rgba(222, 231, 176, 0.6)',
        'blush-glow': '0 0 25px -5px rgba(247, 210, 196, 0.6)',
      },
    },
  },
  plugins: [],
}
