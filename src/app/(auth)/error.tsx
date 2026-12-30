'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AuthError({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error('Auth error:', error);
  }, [error]);

  return (
    <div className='flex min-h-screen items-center justify-center px-4 py-10'>
      <div className='w-full max-w-md rounded-2xl border border-white/[0.07] bg-card/70 p-8 text-center shadow-2xl shadow-black/30'>
        <div className='mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/25 bg-rose-500/10 text-rose-300'>
          <AlertTriangle className='h-7 w-7' />
        </div>
        <h1 className='mt-5 text-xl font-semibold tracking-tight text-foreground'>
          Authentication error
        </h1>
        <p className='mt-2 text-sm text-muted-foreground'>
          Something went wrong while loading this page. Please try again, or
          head back to sign in.
        </p>
        <div className='mt-6 flex flex-wrap justify-center gap-2'>
          <Button onClick={reset}>
            <RotateCw className='h-4 w-4' />
            Try again
          </Button>
          <Button variant='outline' asChild>
            <Link href='/login'>Go to login</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
