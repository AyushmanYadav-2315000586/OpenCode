'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  ChevronRight,
  Clock,
  Inbox,
  MessageSquare,
  Plus,
  RotateCw,
  SearchX,
} from 'lucide-react';
import type {
  ItemWithRelations,
  PriorityCount,
  StatusCount,
} from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import {
  LabelPill,
  PriorityPill,
  ProjectChip,
  StatusPill,
  TypeIcon,
} from '@/components/items/item-badges';
import {
  PRIORITY_META,
  STATUS_META,
  STATUS_OPTIONS,
  TYPE_OPTIONS,
  priorityMeta,
  typeMeta,
} from '@/lib/constants';
import { cn, formatRelativeTime, isOverdue, pluralize } from '@/lib/utils';

/* -------------------------------------------------------------------------- */
/*                                  StatCard                                  */
/* -------------------------------------------------------------------------- */

interface StatCardProps {
  title: string;
  value: number;
  icon: ReactNode;
  hint?: string;
  href?: string;
  active?: boolean;
  loading?: boolean;
}

export function StatCard({
  title,
  value,
  icon,
  hint,
  href,
  active = false,
  loading = false,
}: StatCardProps) {
  const card = (
    <Card
      className={cn(
        'glass-panel-hover group relative h-full overflow-hidden rounded-2xl',
        href && 'cursor-pointer',
        active && 'border-indigo-400/40 bg-indigo-500/[0.07]'
      )}
    >
      <CardContent className='relative flex h-full flex-col p-5'>
        <div className='flex items-start justify-between gap-3'>
          <div className='min-w-0'>
            <p className='text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground'>
              {title}
            </p>
            {loading ? (
              <Skeleton className='mt-2.5 h-8 w-16' />
            ) : (
              <p className='mt-2 text-3xl font-semibold tracking-tight text-foreground'>
                {value}
              </p>
            )}
            {hint && (
              <p className='mt-1.5 truncate text-xs text-muted-foreground'>{hint}</p>
            )}
          </div>
          <span className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-indigo-300 transition-colors group-hover:border-indigo-400/30 group-hover:bg-indigo-500/15'>
            {icon}
          </span>
        </div>
        {href && (
          <span className='mt-4 inline-flex items-center gap-1 text-xs font-medium text-indigo-300 transition-colors group-hover:text-indigo-200'>
            View details
            <ChevronRight className='h-3 w-3 transition-transform group-hover:translate-x-0.5' />
          </span>
        )}
      </CardContent>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className='block h-full rounded-2xl'>
        {card}
      </Link>
    );
  }
  return card;
}

/* -------------------------------------------------------------------------- */
/*                                  ItemCard                                  */
/* -------------------------------------------------------------------------- */

export function ItemCard({ item }: { item: ItemWithRelations }) {
  const dueDate = item.dueDate ? new Date(item.dueDate) : null;
  const overdue = isOverdue(dueDate, item.status);

  return (
    <Card className='glass-panel-hover group relative flex h-full flex-col overflow-hidden rounded-2xl bg-card/60'>
      <div className={cn('absolute inset-x-0 top-0 h-[3px] opacity-80', STATUS_META[item.status as keyof typeof STATUS_META]?.bar ?? 'bg-slate-400')} />

      <CardContent className='flex flex-1 flex-col p-5 pt-6'>
        <div className='flex items-start gap-3'>
          <span className='mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03]'>
            <TypeIcon type={item.type} className='h-4 w-4' />
          </span>
          <div className='min-w-0 flex-1'>
            <h3 className='line-clamp-2 text-[15px] font-semibold leading-snug tracking-tight text-foreground transition-colors group-hover:text-indigo-200'>
              {item.title}
            </h3>
            <p className='mt-1 text-[11px] text-muted-foreground'>
              Updated {formatRelativeTime(item.updatedAt)}
            </p>
          </div>
        </div>

        {item.description ? (
          <p className='mt-3 line-clamp-2 text-sm leading-relaxed text-slate-400'>
            {item.description}
          </p>
        ) : (
          <p className='mt-3 text-sm italic text-muted-foreground/60'>No description</p>
        )}

        <div className='mt-4 flex flex-wrap items-center gap-1.5'>
          <StatusPill status={item.status} />
          <PriorityPill priority={item.priority} />
          {item.project && <ProjectChip project={item.project} />}
          {item.labels.map((label) => (
            <LabelPill key={label.id} label={label} />
          ))}
        </div>

        <div className='mt-auto pt-4'>
          <div className='flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3.5'>
            <div className='flex min-w-0 items-center gap-2'>
              {item.assignee ? (
                <>
                  <Avatar
                    fallback={item.assignee.name || item.assignee.email}
                    src={item.assignee.avatarUrl || undefined}
                    size='sm'
                    className='h-6 w-6 text-[10px]'
                  />
                  <span className='truncate text-xs text-slate-300'>
                    {item.assignee.name || item.assignee.email}
                  </span>
                </>
              ) : (
                <span className='text-xs text-muted-foreground'>Unassigned</span>
              )}
            </div>
            <div className='flex shrink-0 items-center gap-3 text-[11px] text-muted-foreground'>
              <span
                className='inline-flex items-center gap-1'
                title={`${item._count.comments} ${pluralize(item._count.comments, 'comment')}`}
              >
                <MessageSquare className='h-3.5 w-3.5' />
                {item._count.comments}
              </span>
              {dueDate && (
                <span
                  className={cn(
                    'inline-flex items-center gap-1',
                    overdue && 'text-rose-300'
                  )}
                  title={overdue ? 'Overdue' : 'Due date'}
                >
                  <Clock className='h-3.5 w-3.5' />
                  {formatRelativeTime(dueDate)}
                </span>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 BentoGrid                                  */
/* -------------------------------------------------------------------------- */

interface BentoGridProps {
  items: ItemWithRelations[];
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onClearFilters?: () => void;
}

function ItemCardSkeleton() {
  return (
    <Card className='h-full rounded-2xl'>
      <CardContent className='flex h-full flex-col p-5 pt-6'>
        <div className='flex items-start gap-3'>
          <Skeleton className='h-8 w-8 rounded-lg' />
          <div className='flex-1 space-y-2'>
            <Skeleton className='h-4 w-4/5' />
            <Skeleton className='h-3 w-24' />
          </div>
        </div>
        <div className='mt-4 space-y-2'>
          <Skeleton className='h-3.5 w-full' />
          <Skeleton className='h-3.5 w-2/3' />
        </div>
        <div className='mt-4 flex flex-wrap gap-1.5'>
          <Skeleton className='h-6 w-20 rounded-md' />
          <Skeleton className='h-6 w-20 rounded-md' />
          <Skeleton className='h-6 w-16 rounded-md' />
        </div>
        <div className='mt-auto flex items-center justify-between border-t border-white/[0.06] pt-4'>
          <div className='flex items-center gap-2'>
            <Skeleton className='h-6 w-6 rounded-full' />
            <Skeleton className='h-3 w-24' />
          </div>
          <Skeleton className='h-3 w-14' />
        </div>
      </CardContent>
    </Card>
  );
}

export function BentoGrid({
  items,
  loading = false,
  emptyTitle = 'No items found',
  emptyDescription = 'Create your first item to start tracking work.',
  onClearFilters,
}: BentoGridProps) {
  if (loading) {
    return (
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4'>
        {Array.from({ length: 8 }).map((_, i) => (
          <ItemCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className='flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-14 text-center'>
        <div className='flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-indigo-500/20 to-violet-500/10 text-indigo-300'>
          {onClearFilters ? (
            <SearchX className='h-6 w-6' />
          ) : (
            <Inbox className='h-6 w-6' />
          )}
        </div>
        <h3 className='mt-4 text-base font-semibold tracking-tight text-foreground'>
          {emptyTitle}
        </h3>
        <p className='mt-1.5 max-w-sm text-sm text-muted-foreground'>
          {emptyDescription}
        </p>
        <div className='mt-5 flex flex-wrap items-center justify-center gap-2'>
          {onClearFilters && (
            <Button variant='outline' size='sm' onClick={onClearFilters}>
              <RotateCw className='mr-1.5 h-3.5 w-3.5' />
              Clear filters
            </Button>
          )}
          <Button size='sm' asChild>
            <Link href='/dashboard/items/new'>
              <Plus className='mr-1.5 h-4 w-4' />
              Create item
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4'>
      {items.map((item) => (
        <Link
          key={item.id}
          href={'/dashboard/items/' + item.id}
          className='block h-full rounded-2xl'
        >
          <ItemCard item={item} />
        </Link>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Overview widgets                              */
/* -------------------------------------------------------------------------- */

interface StatusOverviewProps {
  byStatus: StatusCount[];
  loading?: boolean;
}

export function StatusOverview({ byStatus, loading = false }: StatusOverviewProps) {
  const countOf = (status: string) =>
    byStatus.find((entry) => entry.status === status)?.count ?? 0;
  const total = STATUS_OPTIONS.reduce((sum, opt) => sum + countOf(opt.value), 0);

  return (
    <Card className='h-full rounded-2xl'>
      <CardContent className='flex h-full flex-col p-5'>
        <div className='flex items-start justify-between gap-3'>
          <div>
            <h2 className='text-sm font-semibold tracking-tight text-foreground'>
              Status overview
            </h2>
            <p className='mt-0.5 text-xs text-muted-foreground'>
              How work is distributed across the workspace
            </p>
          </div>
          {!loading && (
            <span className='rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] font-medium text-muted-foreground'>
              {total} {pluralize(total, 'item')}
            </span>
          )}
        </div>

        {loading ? (
          <div className='mt-6 space-y-5'>
            <Skeleton className='h-2.5 w-full rounded-full' />
            <div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className='h-9 w-full' />
              ))}
            </div>
          </div>
        ) : (
          <>
            <div
              className='mt-6 flex h-2.5 w-full gap-[3px] overflow-hidden rounded-full bg-white/[0.04]'
              role='img'
              aria-label='Status distribution'
            >
              {STATUS_OPTIONS.map((opt) => {
                const count = countOf(opt.value);
                if (count === 0) return null;
                const pct = total > 0 ? (count / total) * 100 : 0;
                return (
                  <div
                    key={opt.value}
                    className={cn('h-full rounded-full transition-all', STATUS_META[opt.value].bar)}
                    style={{ width: `${pct}%`, minWidth: 6 }}
                    title={`${opt.label}: ${count}`}
                  />
                );
              })}
            </div>

            <div className='mt-5 grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3'>
              {STATUS_OPTIONS.map((opt) => {
                const count = countOf(opt.value);
                const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                return (
                  <div
                    key={opt.value}
                    className={cn(
                      'flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5',
                      count === 0 && 'opacity-55'
                    )}
                  >
                    <span className='flex min-w-0 items-center gap-2'>
                      <span className={cn('h-2 w-2 shrink-0 rounded-full', STATUS_META[opt.value].dot)} />
                      <span className='truncate text-xs text-slate-300'>{opt.label}</span>
                    </span>
                    <span className='flex items-baseline gap-1.5'>
                      <span className='text-sm font-semibold tabular-nums text-foreground'>
                        {count}
                      </span>
                      <span className='text-[10px] tabular-nums text-muted-foreground'>
                        {pct}%
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

interface PriorityOverviewProps {
  byPriority: PriorityCount[];
  byType: { type: string; count: number }[];
  loading?: boolean;
}

const PRIORITY_ORDER = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const;

export function PriorityOverview({
  byPriority,
  byType,
  loading = false,
}: PriorityOverviewProps) {
  const countOfPriority = (priority: string) =>
    byPriority.find((entry) => entry.priority === priority)?.count ?? 0;
  const maxPriority = Math.max(
    1,
    ...PRIORITY_ORDER.map((priority) => countOfPriority(priority))
  );

  return (
    <Card className='h-full rounded-2xl'>
      <CardContent className='flex h-full flex-col p-5'>
        <div>
          <h2 className='text-sm font-semibold tracking-tight text-foreground'>
            Priority &amp; type mix
          </h2>
          <p className='mt-0.5 text-xs text-muted-foreground'>
            Where urgency and work types concentrate
          </p>
        </div>

        {loading ? (
          <div className='mt-6 space-y-4'>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className='flex items-center gap-3'>
                <Skeleton className='h-3 w-16' />
                <Skeleton className='h-2 flex-1 rounded-full' />
                <Skeleton className='h-3 w-5' />
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className='mt-5 space-y-3.5'>
              {PRIORITY_ORDER.map((priority) => {
                const count = countOfPriority(priority);
                const meta = priorityMeta(priority);
                return (
                  <div key={priority} className='flex items-center gap-3'>
                    <span className='flex w-[4.5rem] shrink-0 items-center gap-1.5 text-xs text-slate-300'>
                      <span className={cn('h-2 w-2 rounded-full', meta.dot)} />
                      {PRIORITY_META[priority].label}
                    </span>
                    <div className='h-2 flex-1 overflow-hidden rounded-full bg-white/[0.04]'>
                      <div
                        className={cn('h-full rounded-full transition-all', meta.dot)}
                        style={{ width: `${Math.round((count / maxPriority) * 100)}%` }}
                      />
                    </div>
                    <span className='w-5 shrink-0 text-right text-xs font-medium tabular-nums text-foreground'>
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className='mt-auto border-t border-white/[0.06] pt-4'>
              <p className='text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground'>
                By type
              </p>
              <div className='mt-2.5 flex flex-wrap gap-1.5'>
                {TYPE_OPTIONS.map((opt) => {
                  const count = byType.find((entry) => entry.type === opt.value)?.count ?? 0;
                  return (
                    <span
                      key={opt.value}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium',
                        typeMeta(opt.value).chipClass,
                        count === 0 && 'opacity-45'
                      )}
                    >
                      <TypeIcon type={opt.value} className='h-3 w-3' />
                      {opt.label}
                      <span className='tabular-nums opacity-80'>{count}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
