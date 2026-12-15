/** @type {import("tailwindcss").Config} */
module.exports = {
  content: ["./demos/traiteur.html"],
  theme: {
    extend: {
      colors: {
        coral: '#E87A6B',
        red: '#D95D39',
        green: '#2E5A3D',
        blue: '#1A3A4A',
        creole: '#FFF8F0',
      },
      fontFamily: {
        sans: ['Lora', 'serif'],
        script: ['Island Moments', 'cursive'],
        display: ['Abril Fatface', 'serif'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'zoom-slow': 'zoom 20s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-15px)' },
        },
        zoom: {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.08)' },
        },
      }
    },
  },
};
