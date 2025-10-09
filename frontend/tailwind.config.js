/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  darkMode: ["class"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          // Laura Design System Colors
          50: '#E6F2FF',   // lightSurface
          100: '#B3D9FF',  // darkSurface
          300: '#6BB6FF',  // light
          400: '#3D9AFF',  // mediumLight
          600: '#00142a',  // medium (main)
          700: '#001020',  // mediumDark
          900: '#000A15'   // dark
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
          // Laura Design System Colors
          50: '#FFF8E6',   // lightSurface
          100: '#FFEBB3',  // darkSurface
          300: '#E6C466',  // light
          400: '#D4B04C',  // mediumLight
          600: '#b48032',  // medium (main)
          700: '#9A6B28',  // mediumDark
          900: '#80561E'   // dark
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        
        // Laura Design System - Gray Scale
        gray: {
          50: '#F9F9F9',  // lightSurface
          100: '#ECECEC', // darkSurface
          200: '#DDDDDD', // light
          300: '#CCCCCC', // mediumLight
          400: '#9A9A9A', // mediumLight
          500: '#5E5E5E', // medium
          600: '#4A4A4A', // mediumDark
          700: '#3F3F3F', // mediumDark
          800: '#2A2A2A', // dark
          900: '#1E1E1E'  // dark
        },
        
        // Error Colors
        error: {
          50: '#FDE0E0',   // lightSurface
          100: '#F0B0C0',  // darkSurface
          300: '#F48090',  // light
          400: '#E73050',  // mediumLight
          500: '#D00040',  // medium
          600: '#B00030',  // mediumDark
          700: '#F96060'   // dark
        },
        
        // Warning Colors
        warning: {
          50: '#FFFEEE',   // lightSurface
          100: '#FFF4CC',  // darkSurface
          300: '#FFE170',  // light
          400: '#FFDD40',  // mediumLight
          500: '#FFCC00',  // medium
          600: '#FFC300',  // mediumDark
          700: '#ffb500'   // dark
        },
        
        // Success Colors
        success: {
          50: '#E0FAD0',   // lightSurface
          100: '#C0F0A0',  // darkSurface
          300: '#A0E680',  // light
          400: '#80DD70',  // mediumLight
          500: '#00CC00',  // medium
          600: '#00A700',  // mediumDark
          700: '#007000'   // dark
        }
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        // Laura Design System border radius
        'xs': '2px',
        'xl': '12px',
        '2xl': '16px',
        '3xl': '24px',
        'pill': '100px'
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif']
      },
      fontSize: {
        'display-lg': ['48px', { lineHeight: '110%' }],
        'display-md': ['36px', { lineHeight: '110%' }],
        'display-sm': ['32px', { lineHeight: '110%' }],
        'text-xl': ['20px', { lineHeight: '150%' }],
        'text-lg': ['18px', { lineHeight: '150%' }],
        'text-md': ['16px', { lineHeight: '150%' }],
        'text-sm': ['14px', { lineHeight: '150%' }],
        'text-xs': ['12px', { lineHeight: '150%' }]
      },
      boxShadow: {
        'sm': '0px 1px 2px 0px rgba(16,24,40,0.05)',
        'focus': '0px 0px 0px 4px rgba(0,20,42,0.15)'
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [],
}
