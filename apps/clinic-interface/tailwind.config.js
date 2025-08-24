import tailwindcss from 'tailwindcss'

/** @type {import('tailwindcss').Config} */
export default tailwindcss({
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Niger flag colors
        'niger': {
          'orange': '#F59E0B',
          'white': '#FFFFFF', 
          'green': '#10B981'
        },
        // Mobile money provider colors
        'airtel': {
          'red': '#DC2626'
        },
        'moov': {
          'orange': '#D97706'
        },
        // Cultural context colors
        'islamic': {
          'green': '#059669'
        }
      },
      fontFamily: {
        // Niger-specific font stack supporting Hausa characters
        'sans': ['system-ui', '-apple-system', 'Segoe UI', 'Tahoma', 'Verdana', 'sans-serif'],
        'mono': ['Courier New', 'monospace'] // For USSD screens
      },
      spacing: {
        // Touch targets for Niger mobile context
        'touch': '44px'
      },
      animation: {
        // Prayer time indicators
        'prayer-pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
})