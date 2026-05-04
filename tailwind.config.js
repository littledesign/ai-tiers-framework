/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  // Avoid clashing with ng-zorro/Ant Design utility classes by namespacing ours.
  prefix: 'tw-',
  // Disable Tailwind's preflight so it doesn't reset ng-zorro's base styles.
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        // Fidelity-inspired deep green primary palette.
        brand: {
          50: '#E8F1EA',
          100: '#C5DCC9',
          200: '#9CC4A4',
          300: '#6FAA7C',
          400: '#4A965B',
          500: '#237D31', // primary
          600: '#1E6E2B',
          700: '#185A23',
          800: '#12451B',
          900: '#0B2D11',
        },
        tier1: '#237D31',
        tier2: '#B8860B',
        tier3: '#B23A3A',
        // Warm neutral greys used for surfaces, dividers, body copy.
        ink: {
          900: '#1A1F1B',
          700: '#3D4642',
          500: '#6B7570',
          300: '#B7BEB9',
          100: '#E5E8E6',
          50: '#F4F6F4',
        },
      },
      fontFamily: {
        sans: ['"Inter"', '"Segoe UI"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(26,31,27,0.04), 0 1px 3px 0 rgba(26,31,27,0.06)',
        elev: '0 4px 12px 0 rgba(26,31,27,0.08)',
      },
      maxWidth: {
        readable: '72ch',
      },
    },
  },
  plugins: [],
};
