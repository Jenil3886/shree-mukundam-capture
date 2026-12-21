/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: 'var(--paper)',
        espresso: ({ opacityValue }) =>
          opacityValue === undefined
            ? 'var(--ink)'
            : `color-mix(in srgb, var(--ink) calc(${opacityValue} * 100%), transparent)`,
        'espresso-hover': 'var(--action-hover)',
        gold: 'var(--gold)',
        'gold-ink': 'var(--gold-ink)',
        'surface-low': 'var(--paper-deep)',
        'surface-card': 'var(--navigation)',
        'surface-image': 'var(--stone)',
        'on-muted': 'var(--muted)',
        'status-error': 'var(--error-ink)',
        outline: 'var(--line)',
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
