import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./data/**/*.{ts,tsx,md,mdx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#4BA3FF",
          foreground: "#ffffff"
        },
        accent: "#FDBA74",
        soft: "#E9F5FF"
      },
      borderRadius: {
        lg: "16px",
        md: "12px",
        sm: "8px"
      }
    }
  },
  plugins: [require("tailwindcss-animate")]
};

export default config;

