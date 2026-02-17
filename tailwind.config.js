/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0a0a0a',
        'neon-green': '#00ff9d',
        'amber': '#ffbf00',
        'dark-grey': '#1a1a1a',
        'light-grey': '#2a2a2a',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['Inter', 'sans-serif'],
      },
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-5px)' },
          '20%, 40%, 60%, 80%': { transform: 'translateX(5px)' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(0, 255, 157, 0.5)' },
          '50%': { boxShadow: '0 0 20px rgba(0, 255, 157, 0.8)' },
        },
      },
      animation: {
        shake: 'shake 0.5s ease-in-out',
        glow: 'glow 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
