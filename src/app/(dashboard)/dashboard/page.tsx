'use client';

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Loader2,
  Plus,
  RotateCw,
  Search,
  User,
  Users,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BentoGrid,
  PriorityOverview,
  StatCard,
  StatusOverview,
} from '@/components/bento/bento-grid';
import { useItems, useStats } from '@/hooks/useItems';
import type {
  ItemFilters,
  ItemPriority,
  ItemStatus,
  ItemType,
} from '@/lib/validations';
import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  TYPE_OPTIONS,
} from '@/lib/constants';
import { cn, pluralize } from '@/lib/utils';

const PAGE_SIZE = 12;
const FILTER_VALUES = ['all', 'mine', 'team', 'reported'] as const;
type FilterValue = (typeof FILTER_VALUES)[number];

const STATUS_VALUES = STATUS_OPTIONS.map((option) => option.value);
const PRIORITY_VALUES = PRIORITY_OPTIONS.map((option) => option.value);
const TYPE_VALUES = TYPE_OPTIONS.map((option) => option.value);

function parseFilters(params: URLSearchParams): ItemFilters {
  const pick = <T extends string>(
    key: string,
    allowed: readonly T[]
  ): T | undefined => {
    const raw = params.get(key);
    return raw && (allowed as readonly string[]).includes(raw)
      ? (raw as T)
      : undefined;
  };

  const parsedPage = Number(params.get('page'));
  const page =
    Number.isInteger(parsedPage) && parsedPage > 0 && parsedPage <= 10000
      ? parsedPage
      : 1;

  return {
    page,
    limit: PAGE_SIZE,
    status: pick('status', STATUS_VALUES),
    priority: pick('priority', PRIORITY_VALUES),
    type: pick('type', TYPE_VALUES),
    filter: pick('filter', FILTER_VALUES),
    search: params.get('search')?.trim().slice(0, 100) || undefined,
  };
}

function buildQuery(filters: ItemFilters): string {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.priority) params.set('priority', filters.priority);
  if (filters.type) params.set('type', filters.type);
  if (filters.filter && filters.filter !== 'all') {
    params.set('filter', filters.filter);
  }
  if (filters.search) params.set('search', filters.search);
  if (filters.page > 1) params.set('page', String(filters.page));
  return params.toString();
}

const FILTER_TABS: { value: FilterValue; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'mine', label: 'Assigned to me' },
  { value: 'reported', label: 'Reported by me' },
  { value: 'team', label: 'Team' },
];

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();
  const filters = useMemo(
    () => parseFilters(new URLSearchParams(paramsKey)),
    [paramsKey]
  );

  const filtersRef = useRef(filters);
  useEffect(() => {
    filtersRef.current = filters;
  }, [filters]);

  const applyFilters = useCallback(
    (patch: Partial<ItemFilters>) => {
      const next: ItemFilters = { ...filtersRef.current, ...patch };
      if (!('page' in patch)) next.page = 1;
      const query = buildQuery(next);
      router.replace(query ? `/dashboard?${query}` : '/dashboard', {
        scroll: false,
      });
    },
    [router]
  );

  // Debounced search that stays in sync with the URL.
  const [searchInput, setSearchInput] = useState(filters.search ?? '');
  const lastPushedSearch = useRef(filters.search ?? '');

  useEffect(() => {
    const urlSearch = filters.search ?? '';
    if (urlSearch !== lastPushedSearch.current) {
      lastPushedSearch.current = urlSearch;
      setSearchInput(urlSearch);
    }
  }, [filters.search]);

  useEffect(() => {
    const value = searchInput.trim();
    if (value === (filters.search ?? '')) return;
    const timer = setTimeout(() => {
      lastPushedSearch.current = value;
      applyFilters({ search: value || undefined });
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, filters.search, applyFilters]);

  const itemsQuery = useItems(filters);
  const statsQuery = useStats();

  const itemsData = itemsQuery.data;
  const stats = statsQuery.data;
  const items = itemsData?.data ?? [];
  const filtersPending = itemsQuery.isFetching && !itemsQuery.isLoading;

  const activeFilter: FilterValue = filters.filter ?? 'all';
  const doneCount =
    stats?.byStatus.find((entry) => entry.status === 'DONE')?.count ?? 0;
  const completion =
    stats && stats.total > 0 ? Math.round((doneCount / stats.total) * 100) : 0;

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.status ||
      filters.priority ||
      filters.type ||
      (filters.filter && filters.filter !== 'all')
  );

  const tabCount = (value: FilterValue) => {
    if (!stats) return undefined;
    if (value === 'mine') return stats.myItems;
    if (value === 'reported') return stats.reportedItems;
    return stats.total;
  };

  const clearFilters = () => {
    router.replace('/dashboard', { scroll: false });
  };

  let emptyTitle = 'No items yet';
  let emptyDescription =
    'Create your first issue, bug, feature, or task to start tracking work.';

  if (filters.search || filters.status || filters.priority || filters.type) {
    emptyTitle = 'No matching items';
    emptyDescription =
      'Nothing matches the current search and filters. Try adjusting or clearing them.';
  } else if (filters.filter === 'mine') {
    emptyTitle = 'Nothing assigned to you';
    emptyDescription =
      'Items assigned to you will show up here. Browse all items to pick something up.';
  } else if (filters.filter === 'reported') {
    emptyTitle = 'No reported items yet';
    emptyDescription =
      'Items you create are collected here so you can follow their progress.';
  } else if (filters.filter === 'team') {
    emptyTitle = 'No team items yet';
    emptyDescription = 'When anyone in the workspace creates an item, it appears here.';
  }

  const rangeStart =
    itemsData && items.length > 0 ? (filters.page - 1) * filters.limit + 1 : 0;
  const rangeEnd =
    itemsData && items.length > 0
      ? rangeStart + items.length - 1
      : 0;

  return (
    <div className='space-y-6'>
      {/* Page heading */}
      <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <p className='inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-300'>
            <span className='h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-400' />
            Workspace overview
          </p>
          <h1 className='mt-2 text-3xl font-semibold tracking-tight text-foreground'>
            Dashboard
          </h1>
          <p className='mt-1.5 text-sm text-muted-foreground'>
            Track and manage issues, bugs, features, and releases across your workspace.
          </p>
        </div>
        <Button asChild className='w-fit'>
          <Link href='/dashboard/items/new'>
            <Plus className='h-4 w-4' />
            New item
          </Link>
        </Button>
      </div>

      {/* Stat cards */}
      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <StatCard
          title='Total items'
          value={stats?.total ?? 0}
          hint='Across the workspace'
          icon={<LayoutGrid className='h-5 w-5' />}
          href='/dashboard'
          active={activeFilter === 'all'}
          loading={statsQuery.isLoading}
        />
        <StatCard
          title='My items'
          value={stats?.myItems ?? 0}
          hint='Assigned to you'
          icon={<User className='h-5 w-5' />}
          href='/dashboard?filter=mine'
          active={activeFilter === 'mine'}
          loading={statsQuery.isLoading}
        />
        <StatCard
          title='Reported'
          value={stats?.reportedItems ?? 0}
          hint='Created by you'
          icon={<Users className='h-5 w-5' />}
          href='/dashboard?filter=reported'
          active={activeFilter === 'reported'}
          loading={statsQuery.isLoading}
        />
        <StatCard
          title='Completed'
          value={doneCount}
          hint={
            statsQuery.isLoading
              ? 'Loading…'
              : `${completion}% of all items are done`
          }
          icon={<CheckCircle2 className='h-5 w-5' />}
          href='/dashboard?status=DONE'
          active={filters.status === 'DONE'}
          loading={statsQuery.isLoading}
        />
      </div>

      {/* Bento overview row */}
      <div className='grid gap-4 lg:grid-cols-5'>
        <div className='lg:col-span-3'>
          <StatusOverview
            byStatus={stats?.byStatus ?? []}
            loading={statsQuery.isLoading}
          />
        </div>
        <div className='lg:col-span-2'>
          <PriorityOverview
            byPriority={stats?.byPriority ?? []}
            byType={stats?.byType ?? []}
            loading={statsQuery.isLoading}
          />
        </div>
      </div>

      {/* Items section */}
      <Card className='rounded-2xl'>
        <CardContent className='space-y-5 p-5 sm:p-6'>
          <div className='flex flex-col gap-4'>
            <div className='flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between'>
              {/* Filter tabs */}
              <div
                className='no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-white/[0.07] bg-white/[0.02] p-1'
                role='tablist'
                aria-label='Item scope'
              >
                {FILTER_TABS.map((tab) => {
                  const active = activeFilter === tab.value;
                  const count = tabCount(tab.value);
                  return (
                    <button
                      key={tab.value}
                      type='button'
                      role='tab'
                      aria-selected={active}
                      onClick={() =>
                        applyFilters({
                          filter: tab.value === 'all' ? undefined : tab.value,
                        })
                      }
                      className={cn(
                        'inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                        active
                          ? 'bg-indigo-500/20 text-indigo-100 shadow-[inset_0_0_0_1px_rgba(129,140,248,0.3)]'
                          : 'text-muted-foreground hover:bg-white/[0.04] hover:text-slate-200'
                      )}
                    >
                      {tab.label}
                      {typeof count === 'number' && (
                        <span
                          className={cn(
                            'rounded px-1 py-px text-[10px] tabular-nums',
                            active
                              ? 'bg-indigo-400/20 text-indigo-100'
                              : 'bg-white/[0.05] text-muted-foreground'
                          )}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Search + selects */}
              <div className='flex flex-wrap items-center gap-2'>
                <div className='relative w-full sm:w-56'>
                  <Search className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
                  <Input
                    placeholder='Search items…'
                    aria-label='Search items'
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className='h-9 pl-9 pr-8'
                  />
                  {searchInput && (
                    <button
                      type='button'
                      onClick={() => setSearchInput('')}
                      aria-label='Clear search'
                      className='absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground'
                    >
                      <X className='h-3.5 w-3.5' />
                    </button>
                  )}
                </div>

                <Select
                  value={filters.status ?? 'all'}
                  onValueChange={(value) =>
                    applyFilters({
                      status:
                        value === 'all' ? undefined : (value as ItemStatus),
                    })
                  }
                >
                  <SelectTrigger
                    className='h-9 w-[calc(50%-0.25rem)] sm:w-[130px]'
                    aria-label='Filter by status'
                  >
                    <SelectValue placeholder='Status' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All statuses</SelectItem>
                    {STATUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={filters.priority ?? 'all'}
                  onValueChange={(value) =>
                    applyFilters({
                      priority:
                        value === 'all' ? undefined : (value as ItemPriority),
                    })
                  }
                >
                  <SelectTrigger
                    className='h-9 w-[calc(50%-0.25rem)] sm:w-[130px]'
                    aria-label='Filter by priority'
                  >
                    <SelectValue placeholder='Priority' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All priorities</SelectItem>
                    {PRIORITY_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={filters.type ?? 'all'}
                  onValueChange={(value) =>
                    applyFilters({
                      type: value === 'all' ? undefined : (value as ItemType),
                    })
                  }
                >
                  <SelectTrigger
                    className='h-9 w-[calc(50%-0.25rem)] sm:w-[120px]'
                    aria-label='Filter by type'
                  >
                    <SelectValue placeholder='Type' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All types</SelectItem>
                    {TYPE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Results summary */}
            <div className='flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground'>
              <span className='inline-flex items-center gap-2'>
                {itemsData ? (
                  itemsData.total === 0 ? (
                    <>
                      0 {pluralize(0, 'item')}
                    </>
                  ) : (
                    <>
                      Showing <span className='font-medium text-slate-200'>{rangeStart}–{rangeEnd}</span>{' '}
                      of <span className='font-medium text-slate-200'>{itemsData.total}</span>{' '}
                      {pluralize(itemsData.total, 'item')}
                    </>
                  )
                ) : itemsQuery.isLoading ? (
                  'Loading items…'
                ) : (
                  'Items'
                )}
                {filtersPending && (
                  <Loader2 className='h-3.5 w-3.5 animate-spin text-indigo-300' />
                )}
              </span>
              {hasActiveFilters && (
                <button
                  type='button'
                  onClick={clearFilters}
                  className='inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium text-indigo-300 transition-colors hover:bg-indigo-500/10 hover:text-indigo-200'
                >
                  <RotateCw className='h-3 w-3' />
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {itemsQuery.isError ? (
            <div className='flex flex-col items-center rounded-2xl border border-rose-500/25 bg-rose-500/[0.06] px-6 py-12 text-center'>
              <AlertTriangle className='h-8 w-8 text-rose-300' />
              <h3 className='mt-3 text-base font-semibold text-foreground'>
                Couldn&apos;t load items
              </h3>
              <p className='mt-1 max-w-sm text-sm text-muted-foreground'>
                {itemsQuery.error instanceof Error
                  ? itemsQuery.error.message
                  : 'Something went wrong while fetching items.'}
              </p>
              <Button
                variant='outline'
                size='sm'
                className='mt-4'
                onClick={() => itemsQuery.refetch()}
              >
                <RotateCw className='mr-1.5 h-3.5 w-3.5' />
                Try again
              </Button>
            </div>
          ) : (
            <BentoGrid
              items={items}
              loading={itemsQuery.isLoading}
              emptyTitle={emptyTitle}
              emptyDescription={emptyDescription}
              onClearFilters={hasActiveFilters ? clearFilters : undefined}
            />
          )}

          {itemsData && itemsData.totalPages > 1 && (
            <div className='flex items-center justify-between border-t border-white/[0.06] pt-4'>
              <p className='text-xs text-muted-foreground'>
                Page {filters.page} of {itemsData.totalPages}
              </p>
              <div className='flex items-center gap-2'>
                <Button
                  variant='outline'
                  size='sm'
                  disabled={filters.page <= 1 || filtersPending}
                  onClick={() => applyFilters({ page: filters.page - 1 })}
                >
                  <ChevronLeft className='mr-1 h-4 w-4' />
                  Previous
                </Button>
                <Button
                  variant='outline'
                  size='sm'
                  disabled={filters.page >= itemsData.totalPages || filtersPending}
                  onClick={() => applyFilters({ page: filters.page + 1 })}
                >
                  Next
                  <ChevronRight className='ml-1 h-4 w-4' />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className='space-y-6'>
      <div className='space-y-3'>
        <Skeleton className='h-3 w-40' />
        <Skeleton className='h-9 w-48' />
        <Skeleton className='h-4 w-96 max-w-full' />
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
      <Skeleton className='h-[32rem] rounded-2xl' />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
