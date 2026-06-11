/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      screens: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
      },
    },
    extend: {
      colors: {
        'zen': {
          'bg': '#F5F0E8',
          'cream': '#FAF7F2',
          'ochre': '#8B4513',
          'ochre-light': '#A0522D',
          'ochre-dark': '#654321',
          'ink': '#2C2C2C',
          'ink-light': '#4A4A4A',
          'vermillion': '#A52A2A',
          'vermillion-light': '#CD5C5C',
          'pine': '#2E8B57',
          'pine-light': '#3CB371',
          'line': '#D4C8B8',
          'line-light': '#E8E0D5',
        },
      },
      fontFamily: {
        'serif': ['"Source Han Serif SC"', '"Noto Serif SC"', 'SimSun', 'serif'],
        'sans': ['"Source Han Sans SC"', '"Noto Sans SC"', '"PingFang SC"', 'sans-serif'],
      },
      writingMode: {
        'vertical-rl': 'vertical-rl',
      },
      boxShadow: {
        'zen': '0 4px 20px rgba(139, 69, 19, 0.08)',
        'zen-hover': '0 8px 30px rgba(139, 69, 19, 0.15)',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
      },
    },
  },
  plugins: [],
};
