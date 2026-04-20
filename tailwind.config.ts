import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: {
          50: "#fbf8f3",
          100: "#f5efe4",
          200: "#ebdfc8",
        },
        espresso: {
          700: "#4a2e1e",
          800: "#382113",
          900: "#241409",
        },
        terracotta: {
          400: "#e08363",
          500: "#d66a46",
          600: "#c05330",
        },
        sage: {
          400: "#9caf88",
          500: "#7e9670",
        },
      },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        serif: ["Georgia", "Cambria", "serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
