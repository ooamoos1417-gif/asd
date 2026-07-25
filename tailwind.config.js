/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#EAF3F0",
          100: "#CFE4DC",
          200: "#A6CCBC",
          300: "#78B29B",
          400: "#4E9680",
          500: "#2F7A64",
          600: "#1F5B4C", // اللون الأساسي (الأخضر)
          700: "#184A3E",
          800: "#123830",
          900: "#0C2620",
        },
        gold: {
          50: "#FBF6E7",
          100: "#F5EAC4",
          200: "#ECD68F",
          300: "#E0BE5C",
          400: "#D3A93A",
          500: "#C9A227", // اللون الذهبي الأساسي
          600: "#A98419",
          700: "#8A6913",
          800: "#6B510F",
          900: "#4D3A0B",
        },
      },
      fontFamily: {
        display: ["Almarai", "Tajawal", "sans-serif"],
        body: ["Tajawal", "Almarai", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 30px -12px rgba(31,91,76,0.25)",
        card: "0 2px 14px rgba(18,56,48,0.06)",
        gold: "0 10px 26px -10px rgba(201,162,39,0.45)",
      },
      backgroundImage: {
        "diagonal-lines":
          "repeating-linear-gradient(135deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 14px)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};
