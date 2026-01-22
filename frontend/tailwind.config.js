/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Flipkart brand colors
        flipkart: {
          blue: '#2874f0',
          yellow: '#ffe500',
          orange: '#ff9f00',
          green: '#388e3c',
          red: '#ff6161',
          pink: '#e91e63',
          darkBlue: '#172337',
        },
        // Minutes specific
        minutes: {
          pink: '#e91e63',
          magenta: '#c2185b',
          gold: '#ffd700',
        }
      },
      fontFamily: {
        'flipkart': ['Roboto', 'Arial', 'sans-serif'],
      },
      animation: {
        'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-soft': 'bounce 2s infinite',
        'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
      }
    },
  },
  plugins: [],
}

