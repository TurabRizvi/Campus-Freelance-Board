import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#050810',
          secondary: '#0A0F1E',
          card: 'rgba(255, 255, 255, 0.03)',
          'card-hover': 'rgba(0, 212, 255, 0.04)',
        },
        accent: {
          blue: '#00D4FF',
          violet: '#7C3AED',
          green: '#10B981',
          orange: '#FB923C',
          red: '#EF4444',
          gold: '#F59E0B',
        },
        border: {
          default: 'rgba(255, 255, 255, 0.07)',
          hover: 'rgba(0, 212, 255, 0.25)',
          subtle: 'rgba(0, 212, 255, 0.08)',
        },
        text: {
          primary: '#ffffff',
          secondary: 'rgba(255, 255, 255, 0.5)',
          muted: 'rgba(255, 255, 255, 0.25)',
          faint: 'rgba(255, 255, 255, 0.1)',
        },
        flag: {
          blue: 'rgba(0, 212, 255, 0.1)',
          orange: 'rgba(251, 146, 60, 0.1)',
          red: 'rgba(239, 68, 68, 0.1)',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'float': 'float 8s ease-in-out infinite',
        'float-reverse': 'float 8s ease-in-out infinite reverse',
        'shimmer': 'shimmer 2s linear infinite',
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'border-pulse': 'borderPulse 3s ease-in-out infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.4', transform: 'scale(0.7)' },
        },
        float: {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '50%': { transform: 'translate(20px, -20px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        borderPulse: {
          '0%, 100%': { borderColor: 'rgba(0, 212, 255, 0.25)' },
          '50%': { borderColor: 'rgba(0, 212, 255, 0.5)' },
        },
      },
      backgroundImage: {
        'grid-subtle': 'linear-gradient(rgba(0,212,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.025) 1px, transparent 1px)',
      },
      backgroundSize: {
        grid: '40px 40px',
      },
      boxShadow: {
        'glow-blue': '0 0 20px rgba(0, 212, 255, 0.3)',
        'glow-blue-lg': '0 0 40px rgba(0, 212, 255, 0.5)',
        'glow-violet': '0 0 20px rgba(124, 58, 237, 0.3)',
        'glow-card': '0 16px 40px rgba(0, 212, 255, 0.06)',
        'glow-input': '0 0 0 1px rgba(0, 212, 255, 0.5)',
      },
    },
  },
  plugins: [],
}

export default config