/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F7F3E9',
        espresso: '#2B2118',
        'espresso-hover': '#392E25',
        gold: '#A58549',
        'gold-ink': '#765A22',
        'surface-low': '#F4F0E6',
        'surface-card': '#FEFCF7',
        'surface-image': '#E6E2D8',
        'on-muted': '#51443A',
        outline: '#D5C3B5',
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
