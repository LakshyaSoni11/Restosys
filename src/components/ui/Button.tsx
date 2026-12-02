'use client';

import { forwardRef, type ReactNode } from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/ui';
import { springs } from '@/lib/motion';

type Variant = 'primary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children?: ReactNode;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-chili text-bone hover:bg-saffron hover:text-ink disabled:bg-chili/40',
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
      whileTap={reduced || disabled || loading ? undefined : { scale: 0.94 }}
      whileHover={reduced || disabled || loading ? undefined : { scale: 1.02 }}
      transition={springs.press}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-70',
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
