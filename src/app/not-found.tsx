import Link from 'next/link';
import { Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className='flex min-h-screen items-center justify-center px-4'>
      <div className='max-w-md text-center'>
        <div className='mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/25 bg-indigo-500/10 text-indigo-300'>
          <Compass className='h-7 w-7' />
        </div>
        <p className='mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-indigo-300'>
          404
        </p>
        <h1 className='mt-2 text-2xl font-semibold tracking-tight text-white'>
          This page drifted off the board
        </h1>
        <p className='mt-3 text-sm text-muted-foreground'>
          The page you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>
        <Button asChild className='mt-6'>
          <Link href='/dashboard'>Back to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
