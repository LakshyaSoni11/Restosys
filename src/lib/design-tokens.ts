export const tokens = {
  colors: {
    ink: '#12100F',
    surface: '#1B1715',
    raised: '#27201B',
    line: '#3B3028',
    lineBright: '#56463A',
    bone: '#FFF3DF',
    ash: '#B8AA9C',
    saffron: '#FFB627',
    chili: '#FF4D2E',
    ember: '#FF7A2F',
    herb: '#3DDC84',
    mint: '#58C39F',
    brass: '#D9A441',
    smoke: '#9AA3B2',
    cream: '#F7E8C8',
  },
  font: {
    display: "'Outfit', ui-sans-serif, system-ui, sans-serif",
    body: "'Manrope', ui-sans-serif, system-ui, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
  },
  spacing: {
    gutter: '1rem',
    rail: '4.5rem',
    safeBottom: 'calc(4.5rem + env(safe-area-inset-bottom))',
  },
  radius: {
    sharp: '4px',
    control: '12px',
    card: '20px',
    stage: '28px',
    pill: '999px',
  },
  shadow: {
    lifted: '0 18px 50px -28px rgba(255, 182, 39, 0.55)',
    recessed: 'inset 0 1px 0 rgba(255, 243, 223, 0.09), inset 0 -1px 0 rgba(0, 0, 0, 0.24)',
    stage: '0 40px 90px -50px rgba(0, 0, 0, 0.95)',
  },
  motion: {
    duration: {
      instant: '0.01ms',
      fast: '160ms',
      base: '280ms',
      slow: '520ms',
      ritual: '2000ms',
    },
    ease: {
      outExpo: [0.16, 1, 0.3, 1],
      inOut: [0.65, 0, 0.35, 1],
      snap: [0.34, 1.56, 0.64, 1],
    },
    stagger: {
      tight: 0.045,
      base: 0.07,
      ritual: 0.12,
    },
  },
  zIndex: {
    base: 0,
    scene: 1,
    content: 10,
    rail: 30,
    sheet: 50,
    reveal: 70,
    grain: 80,
  },
  texture: {
    grainOpacity: 0.055,
    vignetteOpacity: 0.42,
  },
} as const;

type ColorName = keyof typeof tokens.colors;
type EaseTuple = readonly [number, number, number, number];

const kebab = (value: string) => value.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

const rgbChannels = (hex: string) => {
  const value = hex.replace('#', '');
  const normalized = value.length === 3 ? value.split('').map((char) => char + char).join('') : value;
  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
};

const colorVar = (name: ColorName) => `rgb(var(--color-${kebab(name)}-rgb) / <alpha-value>)`;

const cubicBezier = (ease: EaseTuple) => `cubic-bezier(${ease.join(', ')})`;

export const tailwindColors = {
  ink: colorVar('ink'),
  panel: colorVar('surface'),
  surface: colorVar('surface'),
  raised: colorVar('raised'),
  line: colorVar('line'),
  lineBright: colorVar('lineBright'),
  bone: colorVar('bone'),
  ash: colorVar('ash'),
  saffron: colorVar('saffron'),
  chili: colorVar('chili'),
  ember: colorVar('ember'),
  herb: colorVar('herb'),
  mint: colorVar('mint'),
  brass: colorVar('brass'),
  smoke: colorVar('smoke'),
  cream: colorVar('cream'),
} as const;

export const tailwindKeyframes = {
  rise: {
    from: { opacity: '0', transform: 'translateY(14px) scale(0.985)' },
    to: { opacity: '1', transform: 'translateY(0) scale(1)' },
  },
  pulseDot: {
    '0%, 100%': { opacity: '1', transform: 'scale(1)' },
    '50%': { opacity: '0.4', transform: 'scale(0.82)' },
  },
  sweep: {
    from: { transform: 'translateX(-120%)' },
    to: { transform: 'translateX(120%)' },
  },
  float: {
    '0%, 100%': { transform: 'translateY(0) rotate(-3deg)' },
    '50%': { transform: 'translateY(-12px) rotate(3deg)' },
  },
  glow: {
    '0%, 100%': { boxShadow: '0 0 0 0 rgba(255, 182, 39, 0.42)' },
    '60%': { boxShadow: '0 0 0 14px rgba(255, 182, 39, 0)' },
  },
  emberBreathe: {
    '0%, 100%': { opacity: '0.34', transform: 'translateY(0) scale(0.94)' },
    '50%': { opacity: '0.78', transform: 'translateY(-5px) scale(1.06)' },
  },
  plateSpin: {
    from: { transform: 'rotate(0deg)' },
    to: { transform: 'rotate(360deg)' },
  },
} as const;

export const tailwindAnimation = {
  rise: `rise ${tokens.motion.duration.base} ${cubicBezier(tokens.motion.ease.outExpo)} both`,
  pulseDot: `pulseDot 1.6s ${cubicBezier(tokens.motion.ease.inOut)} infinite`,
  sweep: `sweep 1.4s ${cubicBezier(tokens.motion.ease.inOut)} infinite`,
  float: `float 5s ${cubicBezier(tokens.motion.ease.inOut)} infinite`,
  glow: `glow 2s ${cubicBezier(tokens.motion.ease.outExpo)} infinite`,
  emberBreathe: `emberBreathe 2.4s ${cubicBezier(tokens.motion.ease.inOut)} infinite`,
  plateSpin: `plateSpin 1.8s linear infinite`,
} as const;

export const designTokenCssVariables: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(tokens.colors).flatMap(([name, value]) => [
      [`--color-${kebab(name)}`, value],
      [`--color-${kebab(name)}-rgb`, rgbChannels(value)],
    ]),
  ),
  '--font-display-fallback': tokens.font.display,
  '--font-body-fallback': tokens.font.body,
  '--font-mono-fallback': tokens.font.mono,
  '--space-gutter': tokens.spacing.gutter,
  '--space-rail': tokens.spacing.rail,
  '--space-safe-bottom': tokens.spacing.safeBottom,
  '--radius-sharp': tokens.radius.sharp,
  '--radius-control': tokens.radius.control,
  '--radius-card': tokens.radius.card,
  '--radius-stage': tokens.radius.stage,
  '--radius-pill': tokens.radius.pill,
  '--shadow-lifted': tokens.shadow.lifted,
  '--shadow-recessed': tokens.shadow.recessed,
  '--shadow-stage': tokens.shadow.stage,
  '--duration-instant': tokens.motion.duration.instant,
  '--duration-fast': tokens.motion.duration.fast,
  '--duration-base': tokens.motion.duration.base,
  '--duration-slow': tokens.motion.duration.slow,
  '--duration-ritual': tokens.motion.duration.ritual,
  '--ease-out-expo': cubicBezier(tokens.motion.ease.outExpo),
  '--ease-in-out': cubicBezier(tokens.motion.ease.inOut),
  '--ease-snap': cubicBezier(tokens.motion.ease.snap),
  '--stagger-tight': String(tokens.motion.stagger.tight),
  '--stagger-base': String(tokens.motion.stagger.base),
  '--stagger-ritual': String(tokens.motion.stagger.ritual),
  '--z-base': String(tokens.zIndex.base),
  '--z-scene': String(tokens.zIndex.scene),
  '--z-content': String(tokens.zIndex.content),
  '--z-rail': String(tokens.zIndex.rail),
  '--z-sheet': String(tokens.zIndex.sheet),
  '--z-reveal': String(tokens.zIndex.reveal),
  '--z-grain': String(tokens.zIndex.grain),
  '--grain-opacity': String(tokens.texture.grainOpacity),
  '--vignette-opacity': String(tokens.texture.vignetteOpacity),
};
