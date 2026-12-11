/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF8F2',
        espresso: '#20201E',
        'espresso-hover': '#353530',
        gold: '#A27B2C',
        'gold-ink': '#795B20',
        'surface-low': '#F2EFE5',
        'surface-card': '#FFFDF8',
        'surface-image': '#E9E5DA',
        'on-muted': '#625F57',
        outline: '#DCD3BE',
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'serif'],
        sans: ['DM Sans', 'sans-serif'],
      },
      maxWidth: { site: '1184px' },
    },
  },
  plugins: [],
};
