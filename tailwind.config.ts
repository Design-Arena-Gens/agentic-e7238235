import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './styles/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif']
      },
      colors: {
        neon: {
          pink: '#ff3998',
          blue: '#00f0ff',
          yellow: '#f7ff00'
        },
        dark: '#06010f'
      },
      backgroundImage: {
        grid: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.07) 1px, transparent 0)'
      },
      animation: {
        pulseGlow: 'pulseGlow 2.5s ease-in-out infinite',
        tilt: 'tilt 10s infinite linear'
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(255, 57, 152, 0.4)' },
          '50%': { boxShadow: '0 0 40px rgba(0, 240, 255, 0.5)' }
        },
        tilt: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '50%': { transform: 'rotate(2deg)' }
        }
      }
    }
  },
  plugins: []
};

export default config;
