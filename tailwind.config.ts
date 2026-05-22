import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17202a",
        mist: "#f6f7f9",
        line: "#dde3ea",
        leaf: "#2f7d5c",
        coral: "#d9634f"
      }
    }
  },
  plugins: []
};

export default config;
