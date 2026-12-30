'use client';

import { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Activity,
  Keyboard,
  LayoutGrid,
  LogOut,
  Search,
  Settings,
  User,
  Users,
} from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import {
  CommandPaletteProvider,
  useCommandPalette,
} from '@/hooks/useCommandPalette';
import { CommandPaletteWrapper } from '@/components/command-palette/command-palette-wrapper';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutGrid, filter: null },
  { name: 'My Items', href: '/dashboard?filter=mine', icon: User, filter: 'mine' },
  { name: 'Team', href: '/dashboard?filter=team', icon: Users, filter: 'team' },
] as const;

function NavLinks({
  pathname,
  currentFilter,
}: {
  pathname: string | null;
  currentFilter: string | null;
}) {
  return (
    <nav className='hidden items-center gap-1 md:flex' aria-label='Primary'>
      {navigation.map((item) => {
        const isDashboard = item.filter === null;
        const active =
          pathname === '/dashboard' &&
          (isDashboard
            ? !currentFilter || currentFilter === 'all'
            : currentFilter === item.filter);
        return (
          <Link
            key={item.name}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              active
                ? 'bg-white/[0.07] text-foreground shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]'
                : 'text-muted-foreground hover:bg-white/[0.04] hover:text-foreground'
            )}
          >
            <item.icon
              className={cn('h-4 w-4', active && 'text-indigo-300')}
            />
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}

function DashboardNavLinks() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  return (
    <NavLinks
      pathname={pathname}
      currentFilter={
        pathname === '/dashboard' ? searchParams.get('filter') : null
      }
    />
  );
}

function ShellSkeleton() {
  return (
    <div className='min-h-screen'>
      <div className='border-b border-white/[0.06] bg-background/75'>
        <div className='mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6'>
          <div className='flex items-center gap-3'>
            <Skeleton className='h-8 w-8 rounded-xl' />
            <Skeleton className='h-5 w-28' />
          </div>
          <div className='flex items-center gap-2'>
            <Skeleton className='hidden h-9 w-52 rounded-lg md:block' />
            <Skeleton className='h-9 w-9 rounded-full' />
          </div>
        </div>
      </div>
      <div className='mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6'>
        <div className='space-y-2'>
          <Skeleton className='h-3 w-36' />
          <Skeleton className='h-9 w-48' />
          <Skeleton className='h-4 w-80 max-w-full' />
        </div>
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className='h-[7.5rem] rounded-2xl' />
          ))}
        </div>
        <div className='grid gap-4 lg:grid-cols-5'>
          <Skeleton className='h-56 rounded-2xl lg:col-span-3' />
          <Skeleton className='h-56 rounded-2xl lg:col-span-2' />
        </div>
      </div>
    </div>
  );
}

function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, loading, signingOut, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { open: openCommandPalette, openShortcuts } = useCommandPalette();

  useEffect(() => {
    // Sign-out navigates to /login itself; don't add a `?redirect=` bounce.
    if (signingOut) return;
    if (!loading && !user) {
      const redirect =
        pathname && pathname !== '/'
          ? `?redirect=${encodeURIComponent(pathname)}`
          : '';
      router.replace(`/login${redirect}`);
    }
  }, [user, loading, signingOut, router, pathname]);

  if (loading || !user) {
    return <ShellSkeleton />;
  }

  return (
    <div className='relative min-h-screen'>
      <div className='pointer-events-none fixed inset-0 -z-10 bg-grid-faint opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]' />

      <header className='sticky top-0 z-40 border-b border-white/[0.06] bg-background/75 backdrop-blur-xl'>
        <div className='mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6'>
          <div className='flex min-w-0 items-center gap-3'>
            <Link href='/dashboard' className='flex shrink-0 items-center gap-2.5'>
              <span className='flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-950/50'>
                <Activity className='h-4 w-4 text-white' />
              </span>
              <span className='text-[17px] font-semibold tracking-tight text-white'>
                PulseBoard
              </span>
            </Link>
            <span className='mx-1 hidden h-5 w-px bg-white/10 md:block' />
            <Suspense fallback={<NavLinks pathname={null} currentFilter={null} />}>
              <DashboardNavLinks />
            </Suspense>
          </div>

          <div className='flex items-center gap-1.5'>
            <button
              type='button'
              onClick={openCommandPalette}
              className='hidden h-9 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 text-sm text-muted-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06] hover:text-slate-200 md:inline-flex md:w-48 lg:w-60'
            >
              <Search className='h-4 w-4 shrink-0' />
              <span className='flex-1 truncate text-left'>Search or jump to…</span>
              <kbd className='rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground'>
                ⌘K
              </kbd>
            </button>
            <Button
              variant='ghost'
              size='icon'
              onClick={openCommandPalette}
              className='md:hidden'
              aria-label='Open command palette'
            >
              <Search className='h-4 w-4' />
            </Button>
            <Button
              variant='ghost'
              size='icon'
              onClick={openShortcuts}
              className='hidden sm:flex'
              aria-label='Keyboard shortcuts'
              title='Keyboard shortcuts (?)'
            >
              <Keyboard className='h-4 w-4' />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='ghost'
                  className='relative ml-0.5 h-9 w-9 rounded-full p-0'
                  aria-label='Open account menu'
                >
                  <Avatar
                    className='h-8 w-8 text-xs'
                    fallback={user.name || user.email}
                    src={user.avatarUrl || undefined}
                  />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className='w-60' align='end'>
                <DropdownMenuLabel className='font-normal'>
                  <div className='flex flex-col space-y-0.5'>
                    <p className='text-sm font-medium text-foreground'>
                      {user.name || 'User'}
                    </p>
                    <p className='truncate text-xs text-muted-foreground'>
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href='/dashboard/settings' className='flex items-center gap-2'>
                    <Settings className='h-4 w-4' />
                    Profile &amp; settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => openShortcuts()}
                  className='flex items-center gap-2'
                >
                  <Keyboard className='h-4 w-4' />
                  Keyboard shortcuts
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    void signOut();
                  }}
                  className='text-destructive focus:text-destructive'
                >
                  <LogOut className='h-4 w-4' />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className='mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8'>
        {children}
      </main>
      <CommandPaletteWrapper />
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CommandPaletteProvider>
      <DashboardShell>{children}</DashboardShell>
    </CommandPaletteProvider>
  );
}
