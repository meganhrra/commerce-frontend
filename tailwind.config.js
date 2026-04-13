/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#DC2626',
          dark: '#B91C1C',
          darker: '#991B1B',
          light: '#FEF2F2',
        },
        sidebar: '#161618',
        surface: '#EBEBED',
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#DC2626',
        error: '#DC2626',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInLeft: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pulse2: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.35s ease-out both',
        'fade-in': 'fadeIn 0.25s ease-out both',
        'slide-in-left': 'slideInLeft 0.25s ease-out both',
        'scale-in': 'scaleIn 0.2s ease-out both',
        shimmer: 'shimmer 1.5s infinite linear',
        'pulse-slow': 'pulse2 2s ease-in-out infinite',
      },
      boxShadow: {
        card: '0 1px 3px 0 rgb(0 0 0 / 0.07), 0 2px 6px 0 rgb(0 0 0 / 0.05)',
        'card-hover': '0 8px 24px -4px rgb(220 38 38 / 0.15), 0 4px 8px -2px rgb(0 0 0 / 0.06)',
        modal: '0 20px 60px -12px rgb(0 0 0 / 0.30), 0 4px 16px -4px rgb(0 0 0 / 0.10)',
        sm: '0 1px 2px 0 rgb(0 0 0 / 0.06)',
      },
    },
  },
  plugins: [],
}
