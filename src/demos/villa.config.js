/** @type {import("tailwindcss").Config} */
module.exports = {
  content: ["./demos/villa.html"],
  theme: {
    extend: {
      colors: {
        gold: '#F0A202',
        orange: '#F18805',
        red: '#D95D39',
        dark: '#0E1428',
        green: '#7B9E89',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'float-delay': 'float 7s ease-in-out infinite 1s',
        'zoom-slow': 'zoom 20s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-20px) rotate(2deg)' },
        },
        zoom: {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.12)' },
        },
      }
    },
  },
};
