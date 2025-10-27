/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "iamde-primary": "#123E8B",
        "iamde-primaryDark": "#0C2C62",
        "iamde-accent": "#D7194A",
        "iamde-bg": "#F4F7FB",
      },
    },
  },
  plugins: [],
};
