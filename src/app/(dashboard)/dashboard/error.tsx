'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, LayoutGrid, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error('Dashboard error:', error);
  }, [error]);

  return (
    <div className='flex min-h-[60vh] items-center justify-center py-10'>
      <div className='w-full max-w-md rounded-2xl border border-white/[0.07] bg-card/70 p-8 text-center shadow-2xl shadow-black/30'>
        <div className='mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/25 bg-rose-500/10 text-rose-300'>
          <AlertTriangle className='h-7 w-7' />
        </div>
        <h1 className='mt-5 text-xl font-semibold tracking-tight text-foreground'>
          This view failed to load
        </h1>
        <p className='mt-2 text-sm text-muted-foreground'>
          Something went wrong in the dashboard. Retry the view, or jump back to
          the overview.
        </p>
        <div className='mt-6 flex flex-wrap justify-center gap-2'>
          <Button onClick={reset}>
            <RotateCw className='h-4 w-4' />
            Try again
          </Button>
          <Button variant='outline' asChild>
            <Link href='/dashboard'>
              <LayoutGrid className='h-4 w-4' />
              Dashboard
            </Link>
          </Button>
        </div>
        {error.digest && (
          <p className='mt-4 font-mono text-[11px] text-muted-foreground/80'>
            Reference: {error.digest}
          </p>
        )}
      </div>
    </div>
  );
}
