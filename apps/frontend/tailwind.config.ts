import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        iron: {
          50: "#fff5f5",
          100: "#ffe3e3",
          200: "#ffc9c9",
          300: "#ffa8a8",
          400: "#ff6b6b",
          500: "#ff4d4f",
          600: "#f03e3e",
          700: "#c92a2a",
          800: "#a61e1e",
          900: "#7f1717"
        }
      },
      fontFamily: {
        sans: ["Avenir Next", "Segoe UI", "Helvetica Neue", "Arial", "sans-serif"],
        heading: ["Arial Narrow", "Impact", "Haettenschweiler", "sans-serif"]
      },
      boxShadow: {
        glass: "0 24px 64px rgba(0, 0, 0, 0.35)"
      },
      backgroundImage: {
        "iron-grid":
          "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)"
      }
    }
  },
  plugins: []
};

export default config;
