/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./*.html", "./projets/*.html", "./demos/*.html", "./guides/*.html", "./_dev/*.html", "./src/**/*.js", "./assets/js/*.js"],
  theme: {
    extend: {
      colors: {
        cream: "#F3F9D2",
        "tea-green": "#C9E4A6",
        "willow-green": "#C0D684",
        "midnight-violet": "#3D0B37",
        "blackberry-cream": "#63264A",
        ink: "#1A1A1A",
      },
      fontFamily: {
        heading: ["Space Grotesk", "system-ui", "sans-serif"],
        body: ["Source Sans 3", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      boxShadow: {
        soft: "0 12px 32px -24px rgba(61, 11, 55, 0.24)",
        "soft-lg": "0 20px 44px -24px rgba(61, 11, 55, 0.32)",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0.72", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.52s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};
