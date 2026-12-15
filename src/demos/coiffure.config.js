/** @type {import("tailwindcss").Config} */
module.exports = {
  content: ["./demos/coiffure.html"],
  theme: {
    extend: {
      colors: {
        taupe: '#CC978E',
        ebony: '#626C66',
        charcoal: '#434A42',
        tangerine: '#F39C6B',
        lemon: '#EEE82C',
      },
      fontFamily: {
        title: ['Abril Fatface', 'serif'],
        subtitle: ['Cormorant Garamond', 'serif'],
        body: ['Jost', 'sans-serif'],
      },
      animation: {
        'zoom-slow': 'zoom 20s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
        'spin-slow': 'spin 12s linear infinite',
        'shine': 'shine 3s ease-in-out infinite',
      },
      keyframes: {
        zoom: {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.05)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: 0.7, transform: 'scale(1)' },
          '50%': { opacity: 1, transform: 'scale(1.05)' },
        },
        shine: {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
      }
    },
  },
};
