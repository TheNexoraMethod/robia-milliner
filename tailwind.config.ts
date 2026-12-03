import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Brand palette — unchanged from the original build.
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
      borderRadius: {
        arch: "999px 999px 0 0",
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        draw: {
          from: { strokeDashoffset: "1" },
          to: { strokeDashoffset: "0" },
        },
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        marquee: "marquee 40s linear infinite",
        draw: "draw 3.2s cubic-bezier(.65,0,.35,1) forwards",
        "spin-slow": "spin-slow 28s linear infinite",
        float: "float 7s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
