import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: "#2C4A2E",
          light: "#3A5C3D",
          lighter: "#4A6E4E",
          dark: "#1E3320",
          muted: "#5A7A5C",
        },
        wood: {
          DEFAULT: "#7A5C3F",
          light: "#9A7355",
          dark: "#5C3D2E",
        },
        cream: {
          DEFAULT: "#FAF7F0",
          dark: "#EDE8DE",
          darker: "#DDD6CA",
        },
        stone: "#6B6560",
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
