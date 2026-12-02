import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';
import {
  designTokenCssVariables,
  tailwindAnimation,
  tailwindColors,
  tailwindKeyframes,
  tokens,
} from './src/lib/design-tokens';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: tailwindColors,
      borderRadius: {
        sharp: tokens.radius.sharp,
        control: tokens.radius.control,
        card: tokens.radius.card,
        stage: tokens.radius.stage,
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      spacing: {
        gutter: tokens.spacing.gutter,
        rail: tokens.spacing.rail,
        safe: tokens.spacing.safeBottom,
      },
      boxShadow: {
        ticket: '0 18px 50px -24px rgba(0, 0, 0, 0.8)',
        lift: tokens.shadow.lifted,
        chili: '0 0 28px -6px rgba(255, 77, 46, 0.55)',
        recessed: tokens.shadow.recessed,
        stage: tokens.shadow.stage,
      },
      zIndex: {
        scene: String(tokens.zIndex.scene),
        content: String(tokens.zIndex.content),
        rail: String(tokens.zIndex.rail),
        sheet: String(tokens.zIndex.sheet),
        reveal: String(tokens.zIndex.reveal),
        grain: String(tokens.zIndex.grain),
      },
      keyframes: tailwindKeyframes,
      animation: tailwindAnimation,
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({ ':root': designTokenCssVariables });
    }),
  ],
} satisfies Config;
