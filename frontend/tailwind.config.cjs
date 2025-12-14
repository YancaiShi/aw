/***** Tailwind config for weapp-tailwindcss integration *****/
module.exports = {
  content: [
    "./src/**/*.{vue,nvue,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  corePlugins: {
    preflight: false,
  },
};
