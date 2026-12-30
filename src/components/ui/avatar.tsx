'use client';

import { useState } from 'react';
import { ImgHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface AvatarProps extends ImgHTMLAttributes<HTMLImageElement> {
  fallback?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Avatar = forwardRef<HTMLImageElement, AvatarProps>(
  ({ className, fallback, size = 'md', src, onError, ...props }, ref) => {
    const [error, setError] = useState(false);
    const [loaded, setLoaded] = useState(false);

    const sizes = {
      sm: 'h-8 w-8 text-[11px]',
      md: 'h-10 w-10 text-sm',
      lg: 'h-12 w-12 text-base',
      xl: 'h-16 w-16 text-lg',
    };

    const handleError = (e: React.SyntheticEvent<HTMLImageElement>) => {
      setError(true);
      onError?.(e);
    };

    const handleLoad = () => setLoaded(true);

    const initials = fallback
      ? fallback
          .split(' ')
          .map((n) => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)
      : '?';

    return (
      <div
        className={cn(
          'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-gradient-to-br from-indigo-500/35 via-violet-500/20 to-sky-500/20 text-indigo-50',
          sizes[size],
          className
        )}
      >
        {src && !error && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            ref={ref}
            src={src}
            alt=''
            onLoad={handleLoad}
            onError={handleError}
            className={cn('aspect-square h-full w-full object-cover', loaded ? 'opacity-100' : 'opacity-0')}
            {...props}
          />
        )}
        {(error || !src) && <span className='font-semibold tracking-tight'>{initials}</span>}
      </div>
    );
  }
);
Avatar.displayName = 'Avatar';
