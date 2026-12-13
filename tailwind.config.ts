import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        osis: {
          50: "#fbf8ee",
          100: "#f5eed8",
          200: "#e9dab0",
          300: "#d9c17f",
          400: "#c8ad62",
          500: "#bda55a",
          600: "#9c8238",
          700: "#7a6328",
          800: "#5e4b1f",
          900: "#473818",
          gold: "#ffcb06",
          crimson: "#ed1753",
          maroon: "#6d333a",
          charcoal: "#231f20",
        },
      },
    },
  },
  plugins: [],
};
export default config;
