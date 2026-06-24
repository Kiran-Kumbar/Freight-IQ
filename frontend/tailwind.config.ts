import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // ── Brand ─────────────────────────────────────────────
        primary: {
          DEFAULT: '#14213D',
          dark:    '#0A1628',
          light:   '#1E3A5F',
        },
        accent: {
          DEFAULT: '#4A90E2',
          dark:    '#2563EB',
          light:   '#93C5FD',
        },
        // ── Semantic Surface ──────────────────────────────────
        background: '#F5F7FA',
        surface:    '#FFFFFF',
        border:     '#E2E8F0',
        // ── Semantic Status ───────────────────────────────────
        success: '#16A34A',
        warning: '#D97706',
        danger:  '#DC2626',
        // ── Text ─────────────────────────────────────────────
        text: {
          primary:   '#14213D',
          secondary: '#64748B',
          muted:     '#94A3B8',
        },
      },

      fontFamily: {
        sans: ['var(--font-inter)',         'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'monospace'],
      },

      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.875rem' }],
      },

      boxShadow: {
        card:   '0 1px 3px 0 rgba(0,0,0,.07), 0 1px 2px -1px rgba(0,0,0,.07)',
        'card-md': '0 4px 6px -1px rgba(0,0,0,.08), 0 2px 4px -2px rgba(0,0,0,.08)',
        'card-lg': '0 10px 15px -3px rgba(0,0,0,.08), 0 4px 6px -4px rgba(0,0,0,.08)',
        modal:  '0 20px 25px -5px rgba(0,0,0,.15), 0 8px 10px -6px rgba(0,0,0,.15)',
        input:  '0 0 0 3px rgba(74,144,226,.25)',
      },

      borderRadius: {
        DEFAULT: '0.5rem',
        xl:  '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },

      animation: {
        'fade-in':   'fadeIn .2s ease-out',
        'slide-up':  'slideUp .25s ease-out',
        'spin-slow': 'spin 1.4s linear infinite',
        'toast-in':  'toastIn .3s cubic-bezier(.21,1.02,.73,1)',
        'toast-out': 'toastOut .2s ease-in forwards',
      },

      keyframes: {
        fadeIn:   { from: { opacity: '0' },                          to: { opacity: '1' } },
        slideUp:  { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        toastIn:  { from: { opacity: '0', transform: 'translateY(100%) scale(.9)' }, to: { opacity: '1', transform: 'translateY(0) scale(1)' } },
        toastOut: { from: { opacity: '1' }, to: { opacity: '0', transform: 'scale(.9)' } },
      },

      transitionProperty: {
        height: 'height',
        spacing: 'margin, padding',
      },
    },
  },
  plugins: [],
};

export default config;
