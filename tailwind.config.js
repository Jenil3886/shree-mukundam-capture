/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F7F5F0',
        espresso: '#262626',
        'espresso-hover': '#151515',
        gold: '#999894',
        'gold-ink': '#696864',
        'surface-low': '#EEECE6',
        'surface-card': '#FBFAF7',
        'surface-image': '#D9D6D0',
        'on-muted': 'var(--muted)',
        outline: '#D9D6D0',
      },
      fontFamily: {
        display: ['Bodoni Moda', 'serif'],
        sans: ['DM Sans', 'sans-serif'],
      },
      maxWidth: { site: '1184px' },
    },
  },
  plugins: [],
};
