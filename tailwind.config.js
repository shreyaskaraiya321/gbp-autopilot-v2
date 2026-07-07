/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        charcoal: {
          800: '#1e1e24',
          900: '#121214',
          950: '#0a0a0c',
        }
      }
    },
  },
  plugins: [],
}
