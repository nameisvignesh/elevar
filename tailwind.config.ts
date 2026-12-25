import type { Config } from 'tailwindcss';
import tailwindcssAnimate from 'tailwindcss-animate';

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-plus-jakarta)', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        background: 'var(--bg)',
        foreground: 'var(--ink)',
        canvas: 'var(--bg)',
        surface: 'var(--surface)',
        card: {
          DEFAULT: 'var(--surface)',
          foreground: 'var(--ink)',
        },
        muted: {
          DEFAULT: 'var(--surface-muted)',
          foreground: 'var(--muted)',
        },
        border: 'var(--border)',
        input: 'var(--border)',
        ring: 'var(--accent)',
        primary: {
          DEFAULT: 'var(--ink)',
          foreground: '#ffffff',
        },
        secondary: {
          DEFAULT: 'var(--surface-muted)',
          foreground: 'var(--ink)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          foreground: '#ffffff',
        },
      },
      borderRadius: {
        lg: '0.75rem',
        md: '0.5rem',
        sm: '0.375rem',
      },
      transitionTimingFunction: {
        settle: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
