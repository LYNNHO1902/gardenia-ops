/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#F4F3EF",
        surface: "#FFFFFF",
        ink: "#1A2D24",
        inkHover: "#2B4236",
        secondary: "#E8EFE5",
        accent: "#C26747",
        accentHover: "#A85336",
        border: "#E1DFD6",
        muted: "#6D756C",
        success: "#3B5A4B",
        error: "#9E3C2B",
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', "serif"],
        sans: ['"Outfit"', "system-ui", "sans-serif"],
      },
      letterSpacing: {
        overline: "0.2em",
      },
    },
  },
  plugins: [],
};