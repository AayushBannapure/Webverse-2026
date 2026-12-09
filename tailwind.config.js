/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#101827',
        slateNavy: '#17263A',
        emergencyRed: '#E64B4B',
        intelligenceCyan: '#38BDF8',
        warningAmber: '#F59E0B',
        successEmerald: '#20B98A',
        neutralWhite: '#F8FAFC',
      },
      fontFamily: {
        sans: ['Inter', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
