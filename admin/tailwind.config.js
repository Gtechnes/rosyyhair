/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        'rossy-pink': '#ff2d88', // primary brand pink
        'rossy-dark': '#0f172a',
      }
    },
  },
  plugins: [],
};
