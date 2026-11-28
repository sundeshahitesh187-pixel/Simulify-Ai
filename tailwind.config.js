/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        obsidian: '#05070C',
        lab: '#070B14',
      },
      boxShadow: {
        'cyan-glow': '0 0 28px -4px rgba(6, 182, 212, 0.45)',
        'emerald-glow': '0 0 28px -4px rgba(16, 185, 129, 0.45)',
        'violet-glow': '0 0 28px -4px rgba(139, 92, 246, 0.45)',
      },
    },
  },
  plugins: [],
};
