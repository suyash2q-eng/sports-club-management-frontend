/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        "secondary-fixed": "rgb(var(--sc-secondary-fixed) / <alpha-value>)",
        "on-primary-container":
          "rgb(var(--sc-on-primary-container) / <alpha-value>)",
        "on-tertiary-container":
          "rgb(var(--sc-on-tertiary-container) / <alpha-value>)",
        "error-container": "rgb(var(--sc-error-container) / <alpha-value>)",
        "on-error": "rgb(var(--sc-on-error) / <alpha-value>)",
        "on-secondary-container":
          "rgb(var(--sc-on-secondary-container) / <alpha-value>)",
        surface: "rgb(var(--sc-surface) / <alpha-value>)",
        "outline-variant": "rgb(var(--sc-outline-variant) / <alpha-value>)",
        "secondary-container":
          "rgb(var(--sc-secondary-container) / <alpha-value>)",
        "on-surface-variant":
          "rgb(var(--sc-on-surface-variant) / <alpha-value>)",
        "surface-variant": "rgb(var(--sc-surface-variant) / <alpha-value>)",
        "primary-fixed-dim": "rgb(var(--sc-primary-fixed-dim) / <alpha-value>)",
        "on-secondary": "rgb(var(--sc-on-secondary) / <alpha-value>)",
        "tertiary-fixed": "rgb(var(--sc-tertiary-fixed) / <alpha-value>)",
        "inverse-on-surface":
          "rgb(var(--sc-inverse-on-surface) / <alpha-value>)",
        "surface-container-low":
          "rgb(var(--sc-surface-container-low) / <alpha-value>)",
        "surface-container-highest":
          "rgb(var(--sc-surface-container-highest) / <alpha-value>)",
        primary: "rgb(var(--sc-primary) / <alpha-value>)",
        "surface-container-high":
          "rgb(var(--sc-surface-container-high) / <alpha-value>)",
        "inverse-surface": "rgb(var(--sc-inverse-surface) / <alpha-value>)",
        "on-background": "rgb(var(--sc-on-background) / <alpha-value>)",
        "on-primary-fixed-variant":
          "rgb(var(--sc-on-primary-fixed-variant) / <alpha-value>)",
        "surface-tint": "rgb(var(--sc-surface-tint) / <alpha-value>)",
        "on-tertiary": "rgb(var(--sc-on-tertiary) / <alpha-value>)",
        "on-tertiary-fixed": "rgb(var(--sc-on-tertiary-fixed) / <alpha-value>)",
        "on-surface": "rgb(var(--sc-on-surface) / <alpha-value>)",
        "secondary-fixed-dim":
          "rgb(var(--sc-secondary-fixed-dim) / <alpha-value>)",
        error: "rgb(var(--sc-error) / <alpha-value>)",
        "on-secondary-fixed":
          "rgb(var(--sc-on-secondary-fixed) / <alpha-value>)",
        "surface-container-lowest":
          "rgb(var(--sc-surface-container-lowest) / <alpha-value>)",
        "tertiary-fixed-dim":
          "rgb(var(--sc-tertiary-fixed-dim) / <alpha-value>)",
        "on-primary": "rgb(var(--sc-on-primary) / <alpha-value>)",
        secondary: "rgb(var(--sc-secondary) / <alpha-value>)",
        "on-primary-fixed": "rgb(var(--sc-on-primary-fixed) / <alpha-value>)",
        "primary-container": "rgb(var(--sc-primary-container) / <alpha-value>)",
        "surface-container": "rgb(var(--sc-surface-container) / <alpha-value>)",
        "surface-bright": "rgb(var(--sc-surface-bright) / <alpha-value>)",
        "on-secondary-fixed-variant":
          "rgb(var(--sc-on-secondary-fixed-variant) / <alpha-value>)",
        background: "rgb(var(--sc-background) / <alpha-value>)",
        outline: "rgb(var(--sc-outline) / <alpha-value>)",
        "surface-dim": "rgb(var(--sc-surface-dim) / <alpha-value>)",
        scrim: "rgb(var(--sc-scrim) / <alpha-value>)",
        "primary-fixed": "rgb(var(--sc-primary-fixed) / <alpha-value>)",
        "tertiary-container":
          "rgb(var(--sc-tertiary-container) / <alpha-value>)",
        "on-tertiary-fixed-variant":
          "rgb(var(--sc-on-tertiary-fixed-variant) / <alpha-value>)",
        "inverse-primary": "rgb(var(--sc-inverse-primary) / <alpha-value>)",
        "on-error-container":
          "rgb(var(--sc-on-error-container) / <alpha-value>)",
        tertiary: "rgb(var(--sc-tertiary) / <alpha-value>)",
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        lg: "0.5rem",
        xl: "0.75rem",
        full: "9999px",
      },
      spacing: {
        "space-xs": "0.25rem",
        gutter: "1.25rem",
        "space-md": "1rem",
        "space-sm": "0.5rem",
        margin: "1.5rem",
        "space-lg": "1.5rem",
        "space-xl": "2rem",
      },
      fontFamily: {
        "display-xl-mobile": ["Yeager", "Jost", "Inter", "sans-serif"],
        "body-lg": [
          "Helvetica Now Text",
          "Helvetica Neue",
          "Inter",
          "Arial",
          "sans-serif",
        ],
        "label-md": [
          "Helvetica Now Text",
          "Helvetica Neue",
          "Inter",
          "Arial",
          "sans-serif",
        ],
        "display-xl": ["Yeager", "Jost", "Inter", "sans-serif"],
        "headline-lg": ["Yeager", "Jost", "Inter", "sans-serif"],
        "label-sm": [
          "Helvetica Now Text",
          "Helvetica Neue",
          "Inter",
          "Arial",
          "sans-serif",
        ],
        "headline-md": ["Yeager", "Jost", "Inter", "sans-serif"],
        "figure-lg": ["Yeager", "Jost", "Inter", "sans-serif"],
        "headline-lg-mobile": ["Yeager", "Jost", "Inter", "sans-serif"],
        "headline-sm": ["Yeager", "Jost", "Inter", "sans-serif"],
        "body-md": [
          "Helvetica Now Text",
          "Helvetica Neue",
          "Inter",
          "Arial",
          "sans-serif",
        ],
      },
      fontSize: {
        "display-xl-mobile": [
          "48px",
          { lineHeight: "52px", letterSpacing: "-0.02em", fontWeight: "700" },
        ],
        "body-lg": ["16px", { lineHeight: "24px", fontWeight: "400" }],
        "label-md": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.08em", fontWeight: "500" },
        ],
        "display-xl": [
          "96px",
          { lineHeight: "96px", letterSpacing: "-0.02em", fontWeight: "700" },
        ],
        "headline-lg": [
          "44px",
          { lineHeight: "50px", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        "label-sm": [
          "11px",
          { lineHeight: "14px", letterSpacing: "0.08em", fontWeight: "500" },
        ],
        "headline-md": [
          "28px",
          { lineHeight: "34px", letterSpacing: "-0.01em", fontWeight: "600" },
        ],
        "figure-lg": [
          "36px",
          { lineHeight: "40px", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        "headline-lg-mobile": [
          "32px",
          { lineHeight: "38px", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        "headline-sm": [
          "24px",
          { lineHeight: "30px", letterSpacing: "-0.01em", fontWeight: "600" },
        ],
        "body-md": ["14px", { lineHeight: "21px", fontWeight: "400" }],
      },
    },
  },
  plugins: [],
};
