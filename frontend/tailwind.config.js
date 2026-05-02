/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        iki: {
          cream: '#FAF8F5',
          paper: '#FFFFFF',
          sand: '#F0EBE5',
          stone: '#E8E3DD',
          clay: '#C4785B',
          'clay-dark': '#A8614A',
          sage: '#7B8E6A',
          'sage-light': '#E8EDE4',
          plum: '#8B7EC8',
          ink: '#2D2A26',
          graphite: '#5C5752',
          drift: '#9A948D',
          blush: '#F2DDD7',
          moss: '#A3B596',
          'warm-100': '#F5F0EB',
          'warm-200': '#EDE7E0',
          'warm-300': '#DDD5CC',
        },
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}
