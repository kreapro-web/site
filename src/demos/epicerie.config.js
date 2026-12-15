/** @type {import("tailwindcss").Config} */
module.exports = {
  content: ["./demos/epicerie.html"],
  theme: {
    extend: {
      colors: {
        charcoal: '#3B413C',
        ash: '#9DB5B2',
        cyan: '#DAF0EE',
        aqua: '#94D1BE',
      },
      fontFamily: {
        title: ['Abril Fatface', 'serif'],
        body: ['Cormorant Garamond', 'serif'],
      },
      animation: {
        'zoom-slow': 'zoom 20s ease-in-out infinite alternate',
      },
      keyframes: {
        zoom: {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.05)' },
        },
      }
    },
  },
};
