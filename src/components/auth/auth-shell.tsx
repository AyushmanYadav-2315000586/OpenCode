'use client';

import Link from 'next/link';
import { Command, Gauge, ListChecks, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import type { ReactNode } from 'react';

const highlights = [
  {
    icon: Command,
    title: 'Command palette first',
    description: 'Jump anywhere and create issues without leaving the keyboard.',
  },
  {
    icon: Zap,
    title: 'Optimistic by default',
    description: 'Status changes land instantly and reconcile in the background.',
  },
  {
    icon: ListChecks,
    title: 'Bento status overview',
    description: 'Workload, priorities, and progress at a glance on one board.',
  },
  {
    icon: ShieldCheck,
    title: 'Own your data',
    description: 'Self-hosted SQLite persistence with cookie-session auth.',
  },
];

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className='relative min-h-screen overflow-hidden'>
      <div className='pointer-events-none absolute inset-0 bg-grid-faint opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]' />

      <div className='relative mx-auto flex min-h-screen w-full max-w-7xl items-stretch gap-6 p-4 sm:p-6 lg:p-8'>
        {/* Brand panel */}
        <aside className='relative hidden w-[46%] flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-indigo-500/[0.13] via-slate-900/60 to-sky-500/[0.07] p-10 lg:flex'>
          <div className='pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl' />
          <div className='pointer-events-none absolute -bottom-28 -right-16 h-80 w-80 rounded-full bg-sky-500/15 blur-3xl' />

          <div className='relative'>
            <Link href='/' className='inline-flex items-center gap-3'>
              <span className='flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-900/50'>
                <Sparkles className='h-5 w-5 text-white' />
              </span>
              <span className='text-xl font-semibold tracking-tight text-white'>PulseBoard</span>
            </Link>

            <div className='mt-16 max-w-md'>
              <p className='mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-400/10 px-3 py-1 text-xs font-medium text-indigo-200'>
                <Gauge className='h-3.5 w-3.5' /> Issue &amp; release tracker
              </p>
              <h1 className='text-4xl font-semibold leading-[1.12] tracking-tight text-white'>
                Keep a pulse on every{' '}
                <span className='text-gradient'>issue you ship.</span>
              </h1>
              <p className='mt-4 text-[15px] leading-relaxed text-slate-300/90'>
                A focused workspace for bugs, features, tasks, and releases — with a bento
                dashboard that makes the state of your project obvious in seconds.
              </p>
            </div>
          </div>

          <div className='relative mt-10 grid gap-3 sm:grid-cols-2'>
            {highlights.map((item) => (
              <div
                key={item.title}
                className='rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4 backdrop-blur-sm'
              >
                <item.icon className='h-4 w-4 text-indigo-300' />
                <p className='mt-2.5 text-sm font-medium text-slate-100'>{item.title}</p>
                <p className='mt-1 text-xs leading-relaxed text-slate-400'>{item.description}</p>
              </div>
            ))}
          </div>

          <div className='relative mt-8 flex items-center justify-between text-xs text-slate-500'>
            <span>Local-first • Zero Docker</span>
            <span className='inline-flex items-center gap-1.5'>
              <span className='h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400' />
              Next.js 16 · Prisma · SQLite
            </span>
          </div>
        </aside>

        {/* Form panel */}
        <main className='flex flex-1 flex-col items-center justify-center py-8'>
          <Link href='/' className='mb-8 inline-flex items-center gap-2.5 lg:hidden'>
            <span className='flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-900/40'>
              <Sparkles className='h-4 w-4 text-white' />
            </span>
            <span className='text-lg font-semibold tracking-tight text-white'>PulseBoard</span>
          </Link>
          <div className='w-full max-w-md animate-fade-up'>{children}</div>
          <p className='mt-8 text-center text-xs text-slate-500'>
            PulseBoard · Self-hosted issue &amp; release tracker
          </p>
        </main>
      </div>
    </div>
  );
}
