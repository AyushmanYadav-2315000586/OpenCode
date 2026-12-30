'use client';

import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'info';
}

export const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = 'default', ...props }, ref) => {
    const variants = {
      default: 'border-transparent bg-primary/90 text-primary-foreground',
      secondary: 'border-white/10 bg-white/[0.06] text-slate-200',
      destructive: 'border-rose-500/30 bg-rose-500/15 text-rose-300',
      outline: 'border-white/10 bg-transparent text-slate-300',
      success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
      warning: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
      info: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
    };

    return (
      <div
        ref={ref}
        className={cn(
          'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-5 tracking-wide transition-colors',
          variants[variant],
          className
        )}
        {...props}
      />
    );
  }
);
Badge.displayName = 'Badge';
