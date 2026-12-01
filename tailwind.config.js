/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1e1b4b',
        brand: { 50: '#eef2ff', 100: '#e0e7ff', 500: '#6366f1', 600: '#4f46e5', 700: '#4338ca' },
        coral: '#f43f5e',
        mint: '#10b981',
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', '"PingFang SC"', '"Microsoft YaHei"', 'system-ui', 'sans-serif'],
        korean: ['"Noto Sans KR"', '"Apple SD Gothic Neo"', '"Malgun Gothic"', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(79,70,229,0.08)',
        card: '0 2px 12px rgba(30,27,75,0.06)',
      },
    },
  },
  plugins: [],
};
