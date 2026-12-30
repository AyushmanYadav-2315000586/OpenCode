import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardLoading() {
  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div className='space-y-3'>
          <Skeleton className='h-3 w-36' />
          <Skeleton className='h-9 w-48' />
          <Skeleton className='h-4 w-80 max-w-full' />
        </div>
        <Skeleton className='h-10 w-32 rounded-lg' />
      </div>
      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className='h-[7.5rem] rounded-2xl' />
        ))}
      </div>
      <div className='grid gap-4 lg:grid-cols-5'>
        <Skeleton className='h-60 rounded-2xl lg:col-span-3' />
        <Skeleton className='h-60 rounded-2xl lg:col-span-2' />
      </div>
      <div className='rounded-2xl border border-white/[0.07] bg-card/60 p-5 sm:p-6'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <Skeleton className='h-9 w-80 max-w-full rounded-xl' />
          <div className='flex flex-wrap gap-2'>
            <Skeleton className='h-9 w-56 rounded-lg' />
            <Skeleton className='h-9 w-28 rounded-lg' />
            <Skeleton className='h-9 w-28 rounded-lg' />
          </div>
        </div>
        <div className='mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4'>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className='h-52 rounded-2xl' />
          ))}
        </div>
      </div>
    </div>
  );
}
