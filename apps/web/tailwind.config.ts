import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  safelist: [
    'bg-background',
    'bg-card',
    'bg-surface',
    'bg-inset',
    'text-foreground',
    'bg-muted',
    'text-muted-foreground',
    'border-divider',
    'bg-primary',
    'bg-primary-hover',
    'hover:bg-primary-hover',
    'text-primary',
    'bg-primary-muted',
    'text-primary-foreground',
    'bg-success',
    'bg-success-muted',
    'text-success',
    'text-success-foreground',
    'bg-warning',
    'bg-warning-muted',
    'text-warning',
    'text-warning-foreground',
    'bg-danger-muted',
    'text-danger',
    'text-danger-foreground',
    'bg-accent-muted',
    'text-accent-foreground',
    'shadow-card',
    'shadow-card-hover',
    'shadow-soft',
  ],
  theme: {
    extend: {
      colors: {
        /* Lighter page canvas */
        background: '#f1f2f6',
        foreground: '#18191c',
        /* Cards: slightly darker grey than the page */
        card: '#e4e7ec',
        /* White / near-white for nav & lifted UI */
        surface: '#fafbfc',
        /* Lighter pockets inside darker cards */
        inset: '#f6f7f9',
        /* Deeper grey for tracks & nested bands */
        muted: '#d8dce4',
        'muted-foreground': '#5c6370',
        divider: '#c8cdd6',
        primary: {
          DEFAULT: '#14a800',
          hover: '#108a00',
          foreground: '#ffffff',
          muted: '#e4f5e1',
        },
        success: {
          DEFAULT: '#14a800',
          muted: '#e4f5e1',
          foreground: '#0b5c00',
        },
        warning: {
          DEFAULT: '#d97706',
          muted: '#fef3e2',
          foreground: '#92400e',
        },
        danger: {
          DEFAULT: '#dc2626',
          muted: '#feecec',
          foreground: '#991b1b',
        },
        accent: {
          DEFAULT: '#2563eb',
          muted: '#e8f0fe',
          foreground: '#1d4ed8',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16, 24, 40, 0.06)',
        card: '0 1px 3px rgba(16, 24, 40, 0.07), 0 0 0 1px rgba(16, 24, 40, 0.05)',
        'card-hover': '0 8px 22px rgba(16, 24, 40, 0.1), 0 0 0 1px rgba(16, 24, 40, 0.06)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1rem',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
