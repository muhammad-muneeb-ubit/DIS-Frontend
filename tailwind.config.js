/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#182230',
        muted: '#667085',
        line: '#eaecf0',
        canvas: '#f7f8fa',
        brand: {
          50: '#eef4ff',
          100: '#dce8ff',
          500: '#4678ed',
          600: '#315fce',
          700: '#254ba8',
        },
      },
      boxShadow: {
        card: '0 1px 3px rgba(16, 24, 40, 0.06), 0 1px 2px rgba(16, 24, 40, 0.03)',
      },
    },
  },
  plugins: [],
}
