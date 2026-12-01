/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'],
        brand: ['Space Grotesk', 'Poppins', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      colors: {
        'blue-primary': '#0080F5',
        'blue-secondary': '#090CE8',
        'blue-tertiary': '#1011A6',
        'grey-primary': '#999999',
        'grey-secondary': '#656565',
        'grey-tertiary': '#c4c4c4'
      }
    }
  },
  plugins: []
}
