'use client';

import { ButtonHTMLAttributes, forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/lib/utils';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon' | 'iconSm';
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', asChild = false, type, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';

    const variants = {
      default:
        'bg-primary text-primary-foreground shadow-[0_8px_24px_-10px_rgba(99,102,241,0.9)] hover:bg-[#7477f5] active:bg-[#585beb]',
      destructive:
        'bg-destructive/90 text-destructive-foreground shadow-[0_8px_24px_-12px_rgba(244,63,94,0.8)] hover:bg-destructive',
      outline:
        'border border-white/10 bg-white/[0.03] text-foreground hover:border-white/20 hover:bg-white/[0.07]',
      secondary: 'bg-secondary text-secondary-foreground hover:bg-[#222d45]',
      ghost: 'text-slate-300 hover:bg-white/[0.06] hover:text-foreground',
      link: 'text-indigo-300 underline-offset-4 hover:text-indigo-200 hover:underline',
    };

    const sizes = {
      default: 'h-10 rounded-lg px-4 text-sm',
      sm: 'h-9 rounded-lg px-3 text-sm',
      lg: 'h-11 rounded-xl px-6 text-sm',
      icon: 'h-10 w-10 rounded-lg',
      iconSm: 'h-8 w-8 rounded-lg',
    };

    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : type ?? 'button'}
        className={cn(
          'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
