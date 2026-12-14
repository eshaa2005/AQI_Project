/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          900: '#0a1128',
          800: '#101f42',
          700: '#1c3166',
        },
        aqi: {
          good: '#10b981',       // 0-50 Green
          satisfactory: '#84cc16', // 51-100 Light Green
          moderate: '#f59e0b',   // 101-200 Orange/Yellow
          poor: '#ea580c',       // 201-300 Orange-Red
          verypoor: '#dc2626',   // 301-400 Red
          severe: '#7f1d1d',     // 401-500 Maroon/Dark Red
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
