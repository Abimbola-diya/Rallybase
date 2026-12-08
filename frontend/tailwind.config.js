/** @type {import('tailwindcss').Config} */
export default {
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: {
          DEFAULT: 'var(--bg-card)',
          subtle: 'var(--bg-subtle)',
          hover: 'var(--bg-hover)',
        },
        ink: {
          DEFAULT: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        lavender: {
          DEFAULT: '#DECAFF',
          soft: '#EFE6FF',
          ink: '#3B0764',
        },
      },
      fontFamily: {
        // Active app font: Plus Jakarta Sans ("Instrument Sans" & "Satoshi" kept ready in index.css / main.tsx)
        sans: [
          'var(--font-app, "Plus Jakarta Sans")',
          '"Instrument Sans"',
          '-apple-system',
          'BlinkMacSystemFont',
          'system-ui',
          'sans-serif',
        ],
        mono: [
          'var(--font-app, "Plus Jakarta Sans")',
          '"Instrument Sans"',
          '-apple-system',
          'BlinkMacSystemFont',
          'system-ui',
          'sans-serif',
        ],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
    },
  },
  plugins: [],
};
