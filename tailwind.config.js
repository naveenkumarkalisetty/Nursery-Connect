/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: [
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [
    require("nativewind/preset")
  ],
  theme: {
    extend: {
      colors: {
        'true-black': '#000000',
        'dark-surface': '#0a0a0a',
        'dark-elevated': '#121212',
        'dark-border': '#1a1b1e',
      }
    },
  },
  plugins: [],
}