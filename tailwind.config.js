/** @type {import('tailwindcss').Config} */

function withOpacity(variableName) {
  return ({ opacityValue }) => {
    if (opacityValue !== undefined) {
      return `rgba(var(${variableName}), ${opacityValue})`;
    }
    return `rgb(var(${variableName}))`;
  };
}

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'deep-space': {
          50: withOpacity('--color-deep-space-50'),
          100: withOpacity('--color-deep-space-100'),
          200: withOpacity('--color-deep-space-200'),
          300: withOpacity('--color-deep-space-300'),
          400: withOpacity('--color-deep-space-400'),
          500: withOpacity('--color-deep-space-500'),
          600: withOpacity('--color-deep-space-600'),
          700: withOpacity('--color-deep-space-700'),
          800: withOpacity('--color-deep-space-800'),
          900: withOpacity('--color-deep-space-900'),
          950: withOpacity('--color-deep-space-950'),
        },
        'tech-cyan': withOpacity('--color-tech-cyan'),
        'alert-orange': withOpacity('--color-alert-orange'),
        'alert-red': withOpacity('--color-alert-red'),
        'alert-emergency': withOpacity('--color-alert-emergency'),
        'success-green': withOpacity('--color-success-green'),
        'data-purple': withOpacity('--color-data-purple'),
        'data-violet': withOpacity('--color-data-violet'),
      },
      fontFamily: {
        sans: ['"Source Han Sans SC"', '"Noto Sans SC"', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 20px rgba(0, 212, 255, 0.3)',
        'glow-cyan-sm': '0 0 10px rgba(0, 212, 255, 0.25)',
        'glow-red': '0 0 20px rgba(255, 59, 92, 0.3)',
        'glow-green': '0 0 20px rgba(0, 230, 118, 0.3)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.4)',
        'card-hover': '0 8px 32px rgba(0, 212, 255, 0.15)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'flow': 'flow 3s linear infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(0, 212, 255, 0.3)' },
          '100%': { boxShadow: '0 0 20px rgba(0, 212, 255, 0.6)' },
        },
        flow: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
      },
    },
  },
  plugins: [],
};
