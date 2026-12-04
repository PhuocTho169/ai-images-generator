/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        display: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        serif: ["Instrument Serif", "Times New Roman", "Georgia", "serif"],
      },
      colors: {
        /* ---- Kivvi moonlit-forest palette (midnight blue + ember gold) ---- */
        blue: {
          DEFAULT: "#8FC6D4",   // icy cyan (accent text / marks)
          deep: "#5E93A2",
          light: "#142838",     // dark teal tint (chip background)
        },
        purple: {
          DEFAULT: "#74A9B8",   // cool moonlit teal (secondary accent)
          deep: "#4E8496",
          light: "#C7E0E5",     // pale teal (text on dark)
        },
        charcoal: "#081520",    // deep midnight (solid dark backgrounds)
        obsidian: "#03070C",    // near-black backdrop (archive / lower sections)
        "obsidian-soft": "#060D14",
        ink: "#0B1118",         // dark text placed on gold buttons
        muted: "#9BB2C2",       // cool muted copy
        subtle: "#647C8C",      // dim captions / meta
        border: "#20384A",      // cool hairline
        lavender: "#0C1D2B",    // dark teal tint (soft section background)
        "light-blue": "#122838", // dark teal tint (chip background)
        surface: "#0B1B29",     // recessed surface
        "surface-container": "#12283A",

        /* ---- App shell ---- */
        background: "#0A1826",
        foreground: "#E7EEF2",
        card: "#0E2131",
        accent: "#8FC6D4",
      },
      borderRadius: {
        sm2: "0.125rem",
        xl: "0.75rem",
        "2xl": "1rem",
      },
    },
  },
  plugins: [],
}
