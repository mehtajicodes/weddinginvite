/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        wine: { DEFAULT: '#6e1f2f', deep: '#4a1220', soft: '#8a3446' },
        gold: { DEFAULT: '#c9a45c', light: '#ead7a8', pale: '#f4e9cc', deep: '#9c7a3c' },
        ivory: { DEFAULT: '#fbf6ee', warm: '#f7efe2' },
        blush: { DEFAULT: '#f6e1dc', deep: '#ecc5bd', soft: '#fbeeea' },
        ink: { DEFAULT: '#3b2a26', soft: '#6b5650' },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Montserrat', 'system-ui', 'sans-serif'],
      },
      maxWidth: { phone: '480px' },
    },
  },
  plugins: [],
}
