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
      fontSize: {
        micro: ['var(--type-micro)', { lineHeight: '1.4' }],
        body: ['var(--type-body)', { lineHeight: '1.6' }],
        lead: ['var(--type-lead)', { lineHeight: '1.6' }],
        h3: ['var(--type-h3)', { lineHeight: '1.15' }],
        h2: ['var(--type-h2)', { lineHeight: '1.05' }],
        h1: ['var(--type-h1)', { lineHeight: '0.95' }],
        hero: ['var(--type-hero)', { lineHeight: '0.88' }],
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
        e1: 'var(--elevation-1)',
        e2: 'var(--elevation-2)',
        e3: 'var(--elevation-3)',
        e4: 'var(--elevation-4)',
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
