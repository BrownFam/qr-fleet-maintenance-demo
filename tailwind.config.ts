import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#141210",
          900: "#1c1917",
          800: "#292524",
          700: "#44403c",
        },
        case: {
          DEFAULT: "#c8102e",
          dark: "#9b0c24",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(20,18,16,0.06), 0 8px 24px rgba(20,18,16,0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
