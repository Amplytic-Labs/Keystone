const { hairlineWidth } = require('nativewind/theme');

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Almarai-Regular", "sans-serif"],
        regular: ["Almarai-Regular", "sans-serif"],
        medium: ["Almarai-Regular", "sans-serif"],
        semibold: ["Almarai-Bold", "sans-serif"],
        bold: ["Almarai-Bold", "sans-serif"],
        light: ["Almarai-Light", "sans-serif"],
        extrabold: ["Almarai-ExtraBold", "sans-serif"],
      },
      colors: {
        // Base design tokens (shadcn-style CSS vars)
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },

        // Emerald Organic design tokens (from stitch designs)
        'surface-dim': '#d9dada',
        'surface-bright': '#f8f9f9',
        'surface-container-lowest': '#ffffff',
        'surface-container-low': '#f3f4f4',
        'surface-container': '#edeeee',
        'surface-container-high': '#e7e8e8',
        'surface-container-highest': '#e1e3e3',
        'on-surface': '#191c1c',
        'on-surface-variant': '#3d4a42',
        'inverse-surface': '#2e3131',
        'inverse-on-surface': '#f0f1f1',
        'surface-tint': '#006c49',
        'surface-variant': '#e1e3e3',
        'surface-border': '#e1e3e3',

        'primary-container': '#00855b',
        'on-primary-container': '#f5fff6',
        'primary-fixed': '#81f9c0',
        'primary-fixed-dim': '#64dca6',
        'on-primary-fixed': '#002113',
        'on-primary-fixed-variant': '#005236',

        'secondary-container': '#d7e6e3',
        'on-secondary-container': '#596765',
        'secondary-fixed': '#d7e6e3',
        'secondary-fixed-dim': '#bbcac7',
        'on-secondary-fixed': '#111e1c',
        'on-secondary-fixed-variant': '#3c4948',

        'tertiary': '#535e5c',
        'tertiary-container': '#6b7775',
        'on-tertiary': '#ffffff',
        'on-tertiary-container': '#f3fffc',
        'tertiary-fixed': '#d9e5e2',
        'tertiary-fixed-dim': '#bdc9c6',
        'on-tertiary-fixed': '#131e1c',
        'on-tertiary-fixed-variant': '#3e4947',

        'error-container': '#ffdad6',
        'on-error-container': '#93000a',

        'outline-variant': '#bccac0',

        'inverse-primary': '#64dca6',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      borderWidth: {
        hairline: hairlineWidth(),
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
  future: {
    hoverOnlyWhenSupported: true,
  },
  plugins: [require('tailwindcss-animate')],
}
