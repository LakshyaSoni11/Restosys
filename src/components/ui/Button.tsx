'use client';

import { forwardRef, type ReactNode } from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/ui';
import { springs } from '@/lib/motion';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children?: ReactNode;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-saffron text-ink shadow-lift hover:bg-chili hover:text-bone disabled:bg-saffron/35 disabled:text-ink/60',
  secondary:
    'border border-lineBright bg-raised/70 text-bone hover:border-saffron hover:text-saffron',
  ghost: 'border border-line bg-panel/60 text-bone hover:border-saffron hover:text-saffron',
  danger: 'border border-chili/50 text-chili hover:bg-chili/10',
};

const SIZES: Record<Size, string> = {
  sm: 'min-h-10 px-4 text-sm',
  md: 'min-h-12 px-5 text-sm',
  lg: 'min-h-14 px-7 text-base',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading = false, className, children, disabled, ...props },
  ref,
) {
  const reduced = useReducedMotion();

  return (
    <motion.button
      ref={ref}
      disabled={disabled || loading}
      whileTap={reduced || disabled || loading ? undefined : { scale: 0.97 }}
      whileHover={reduced || disabled || loading ? undefined : { y: -1, scale: 1.01 }}
      transition={springs.press}
      className={cn(
        'inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold tracking-[0.01em] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-70',
        'focus-visible:ring-2 focus-visible:ring-saffron focus-visible:ring-offset-2 focus-visible:ring-offset-ink',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {loading && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </motion.button>
  );
});
