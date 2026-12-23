/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FFF6E9',
        paper: '#FFFCF6',
        ink: '#4E3B36',
        muted: '#8E7B74',
        coral: { DEFAULT: '#FF8B73', deep: '#E76851', soft: '#FFD9CF', pale: '#FFF0EB' },
        sky: { DEFAULT: '#72C2F2', deep: '#3E9DD6', soft: '#CDEBFC', pale: '#ECF8FF' },
        mint: { DEFAULT: '#7FD8C0', deep: '#3FB39A', soft: '#CDEFE6', pale: '#EBFAF5' },
        butter: { DEFAULT: '#FFD166', deep: '#E4AE35', soft: '#FFEBBE', pale: '#FFF8E4' },
        lilac: { DEFAULT: '#B9A4F2', deep: '#8F75D9', soft: '#E4DBFB', pale: '#F4EFFF' },
        berry: { DEFAULT: '#F27FA5', deep: '#D45A83', soft: '#FBD3E0', pale: '#FFF0F5' }
      },
      fontFamily: {
        display: ['Jua', 'Apple SD Gothic Neo', 'sans-serif'],
        body: ['"Gowun Dodum"', 'Apple SD Gothic Neo', 'sans-serif']
      },
      boxShadow: {
        soft: '0 14px 40px rgba(126, 91, 72, 0.12)',
        card: '0 6px 0 rgba(126, 91, 72, 0.10), 0 18px 36px rgba(126, 91, 72, 0.10)',
        pop: '0 10px 30px rgba(78, 59, 54, 0.18)'
      },
      borderRadius: {
        blob: '2rem',
        '4xl': '2.5rem'
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' }
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0) rotate(-1.5deg)' },
          '50%': { transform: 'translateY(-12px) rotate(1.5deg)' }
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' }
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(.82) translateY(12px)' },
          '70%': { opacity: '1', transform: 'scale(1.03) translateY(-2px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' }
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' }
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' }
        },
        'slide-in-right': {
          from: { opacity: '0', transform: 'translateX(28px)' },
          to: { opacity: '1', transform: 'translateX(0)' }
        },
        twinkle: {
          '0%, 100%': { opacity: '.25', transform: 'scale(.8)' },
          '50%': { opacity: '1', transform: 'scale(1.15)' }
        },
        heart: {
          '0%': { opacity: '0', transform: 'translateY(0) scale(.5)' },
          '25%': { opacity: '1', transform: 'translateY(-22px) scale(1.1)' },
          '100%': { opacity: '0', transform: 'translateY(-76px) scale(.85)' }
        },
        bubble: {
          '0%': { transform: 'translateY(20px) scale(.9)', opacity: '0' },
          '15%': { opacity: '.85' },
          '100%': { transform: 'translateY(-115vh) scale(1.08)', opacity: '0' }
        },
        wave: {
          '0%, 100%': { transform: 'translateX(0)' },
          '50%': { transform: 'translateX(-18px)' }
        },
        sway: {
          '0%, 100%': { transform: 'rotate(-5deg)' },
          '50%': { transform: 'rotate(5deg)' }
        },
        'pet-bounce': {
          '0%, 100%': { transform: 'translateY(0) scale(1, 1)' },
          '35%': { transform: 'translateY(-22px) scale(.97, 1.04)' },
          '60%': { transform: 'translateY(0) scale(1.05, .95)' }
        },
        'pet-wiggle': {
          '0%, 100%': { transform: 'rotate(-5deg) translateY(0)' },
          '25%': { transform: 'rotate(5deg) translateY(-5px)' },
          '50%': { transform: 'rotate(-4deg) translateY(0)' },
          '75%': { transform: 'rotate(4deg) translateY(-4px)' }
        },
        'pet-sleep': {
          '0%, 100%': { transform: 'rotate(-7deg) translateY(3px) scale(1.02, .97)' },
          '50%': { transform: 'rotate(-9deg) translateY(5px) scale(1.04, .95)' }
        },
        'pet-nom': {
          '0%, 100%': { transform: 'translateY(0) rotate(0)' },
          '25%': { transform: 'translateY(4px) rotate(-4deg) scale(1.03, .96)' },
          '50%': { transform: 'translateY(0) rotate(3deg)' },
          '75%': { transform: 'translateY(4px) rotate(-2deg) scale(1.02, .97)' }
        },
        roam: {
          '0%': { transform: 'translateX(-14px) rotate(-2deg)' },
          '50%': { transform: 'translateX(18px) rotate(2deg)' },
          '100%': { transform: 'translateX(-14px) rotate(-2deg)' }
        },
        confetti: {
          '0%': { transform: 'translateY(-10vh) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(110vh) rotate(720deg)', opacity: '.9' }
        },
        'page-turn': {
          from: { opacity: '0', transform: 'perspective(1200px) rotateY(-18deg) translateX(24px)' },
          to: { opacity: '1', transform: 'perspective(1200px) rotateY(0) translateX(0)' }
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' }
        },
        'drift': {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '50%': { transform: 'translate(16px, -10px)' }
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' }
        }
      },
      animation: {
        float: 'float 3.2s ease-in-out infinite',
        'float-slow': 'float-slow 5s ease-in-out infinite',
        wiggle: 'wiggle 1.8s ease-in-out infinite',
        'pop-in': 'pop-in .45s cubic-bezier(.2,.9,.3,1.3) both',
        'fade-in': 'fade-in .3s ease both',
        'slide-up': 'slide-up .35s ease both',
        'slide-in-right': 'slide-in-right .3s ease both',
        twinkle: 'twinkle 2.2s ease-in-out infinite',
        heart: 'heart 1.5s ease-out forwards',
        bubble: 'bubble 9s linear infinite',
        wave: 'wave 5s ease-in-out infinite',
        sway: 'sway 3.4s ease-in-out infinite',
        'pet-bounce': 'pet-bounce .7s ease-in-out infinite',
        'pet-wiggle': 'pet-wiggle .9s ease-in-out infinite',
        'pet-sleep': 'pet-sleep 3.2s ease-in-out infinite',
        'pet-nom': 'pet-nom .45s ease-in-out infinite',
        roam: 'roam 7s ease-in-out infinite',
        confetti: 'confetti 2.6s linear infinite',
        'page-turn': 'page-turn .5s cubic-bezier(.2,.8,.3,1) both',
        'spin-slow': 'spin-slow 18s linear infinite',
        drift: 'drift 6s ease-in-out infinite',
        shimmer: 'shimmer 2.4s linear infinite'
      }
    }
  },
  plugins: []
};
