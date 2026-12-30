import { Skeleton } from '@/components/ui/skeleton';

export default function ItemDetailLoading() {
  return (
    <div className='mx-auto max-w-6xl space-y-6'>
      <Skeleton className='h-8 w-36' />
      <div className='space-y-3'>
        <div className='flex gap-2'>
          <Skeleton className='h-6 w-20 rounded-md' />
          <Skeleton className='h-6 w-20 rounded-md' />
          <Skeleton className='h-6 w-16 rounded-md' />
        </div>
        <Skeleton className='h-9 w-2/3 max-w-xl' />
        <Skeleton className='h-4 w-44' />
      </div>
      <div className='grid gap-6 lg:grid-cols-3'>
        <div className='space-y-6 lg:col-span-2'>
          <div className='rounded-2xl border border-white/[0.07] bg-card/60 p-6'>
            <Skeleton className='h-4 w-28' />
            <div className='mt-4 space-y-2.5'>
              <Skeleton className='h-4 w-full' />
              <Skeleton className='h-4 w-11/12' />
              <Skeleton className='h-4 w-3/4' />
            </div>
          </div>
          <div className='rounded-2xl border border-white/[0.07] bg-card/60 p-6'>
            <Skeleton className='h-4 w-24' />
            <div className='mt-5 space-y-4'>
              <Skeleton className='h-20 w-full' />
              <Skeleton className='h-9 w-32' />
            </div>
          </div>
        </div>
        <div className='h-fit rounded-2xl border border-white/[0.07] bg-card/60 p-6'>
          <div className='space-y-5'>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className='space-y-2'>
                <Skeleton className='h-3 w-16' />
                <Skeleton className='h-5 w-32' />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
