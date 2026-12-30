'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AppError({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className='flex min-h-[70vh] items-center justify-center px-4 py-16'>
      <div className='w-full max-w-md rounded-2xl border border-white/[0.07] bg-card/70 p-8 text-center shadow-2xl shadow-black/30 backdrop-blur'>
        <div className='mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/25 bg-rose-500/10 text-rose-300'>
          <AlertTriangle className='h-7 w-7' />
        </div>
        <h1 className='mt-5 text-xl font-semibold tracking-tight text-foreground'>
          Something went wrong
        </h1>
        <p className='mt-2 text-sm text-muted-foreground'>
          An unexpected error interrupted this page. You can retry, or head back
          to the dashboard.
        </p>
        {error.digest && (
          <p className='mt-3 font-mono text-[11px] text-muted-foreground/80'>
            Reference: {error.digest}
          </p>
        )}
        <div className='mt-6 flex flex-wrap justify-center gap-2'>
          <Button onClick={reset}>
            <RotateCw className='h-4 w-4' />
            Try again
          </Button>
          <Button variant='outline' asChild>
            <Link href='/'>
              <Home className='h-4 w-4' />
              Go home
            </Link>
          </Button>
        </div>
        {process.env.NODE_ENV !== 'production' && error.message && (
          <details className='mt-5 text-left text-xs text-muted-foreground'>
            <summary className='cursor-pointer select-none'>Error details</summary>
            <pre className='mt-2 max-h-40 overflow-auto rounded-lg border border-white/10 bg-black/30 p-3 font-mono text-[11px] text-rose-200'>
              {error.message}
            </pre>
          </details>
        )}
      </div>
    </div>
  );
}
