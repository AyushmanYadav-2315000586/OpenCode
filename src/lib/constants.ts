import type { ItemPriority, ItemStatus, ItemType } from '@/lib/validations';

export interface Option<T extends string> {
  value: T;
  label: string;
}

export const STATUS_OPTIONS: Option<ItemStatus>[] = [
  { value: 'BACKLOG', label: 'Backlog' },
  { value: 'TODO', label: 'To Do' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'IN_REVIEW', label: 'In Review' },
  { value: 'DONE', label: 'Done' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export const PRIORITY_OPTIONS: Option<ItemPriority>[] = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'CRITICAL', label: 'Critical' },
];

export const TYPE_OPTIONS: Option<ItemType>[] = [
  { value: 'ISSUE', label: 'Issue' },
  { value: 'BUG', label: 'Bug' },
  { value: 'FEATURE', label: 'Feature' },
  { value: 'TASK', label: 'Task' },
  { value: 'RELEASE', label: 'Release' },
];

export interface StatusMeta {
  label: string;
  dot: string;
  pill: string;
  bar: string;
  glow: string;
}

export const STATUS_META: Record<ItemStatus, StatusMeta> = {
  BACKLOG: {
    label: 'Backlog',
    dot: 'bg-slate-400',
    pill: 'bg-slate-400/10 text-slate-300 border-slate-400/25',
    bar: 'bg-slate-400',
    glow: 'shadow-slate-400/30',
  },
  TODO: {
    label: 'To Do',
    dot: 'bg-sky-400',
    pill: 'bg-sky-400/10 text-sky-300 border-sky-400/25',
    bar: 'bg-sky-400',
    glow: 'shadow-sky-400/30',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    dot: 'bg-amber-400',
    pill: 'bg-amber-400/10 text-amber-300 border-amber-400/25',
    bar: 'bg-amber-400',
    glow: 'shadow-amber-400/30',
  },
  IN_REVIEW: {
    label: 'In Review',
    dot: 'bg-violet-400',
    pill: 'bg-violet-400/10 text-violet-300 border-violet-400/25',
    bar: 'bg-violet-400',
    glow: 'shadow-violet-400/30',
  },
  DONE: {
    label: 'Done',
    dot: 'bg-emerald-400',
    pill: 'bg-emerald-400/10 text-emerald-300 border-emerald-400/25',
    bar: 'bg-emerald-400',
    glow: 'shadow-emerald-400/30',
  },
  CANCELLED: {
    label: 'Cancelled',
    dot: 'bg-rose-400',
    pill: 'bg-rose-400/10 text-rose-300 border-rose-400/25',
    bar: 'bg-rose-400',
    glow: 'shadow-rose-400/30',
  },
};

export interface PriorityMeta {
  label: string;
  pill: string;
  dot: string;
  bars: number;
}

export const PRIORITY_META: Record<ItemPriority, PriorityMeta> = {
  LOW: {
    label: 'Low',
    pill: 'bg-slate-400/10 text-slate-300 border-slate-400/25',
    dot: 'bg-slate-400',
    bars: 1,
  },
  MEDIUM: {
    label: 'Medium',
    pill: 'bg-sky-400/10 text-sky-300 border-sky-400/25',
    dot: 'bg-sky-400',
    bars: 2,
  },
  HIGH: {
    label: 'High',
    pill: 'bg-orange-400/10 text-orange-300 border-orange-400/25',
    dot: 'bg-orange-400',
    bars: 3,
  },
  CRITICAL: {
    label: 'Critical',
    pill: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    dot: 'bg-rose-500',
    bars: 4,
  },
};

export interface TypeMeta {
  label: string;
  iconClass: string;
  chipClass: string;
}

export const TYPE_META: Record<ItemType, TypeMeta> = {
  ISSUE: {
    label: 'Issue',
    iconClass: 'text-sky-300',
    chipClass: 'bg-sky-400/10 text-sky-300 border-sky-400/25',
  },
  BUG: {
    label: 'Bug',
    iconClass: 'text-rose-300',
    chipClass: 'bg-rose-500/10 text-rose-300 border-rose-500/25',
  },
  FEATURE: {
    label: 'Feature',
    iconClass: 'text-violet-300',
    chipClass: 'bg-violet-500/10 text-violet-300 border-violet-500/25',
  },
  TASK: {
    label: 'Task',
    iconClass: 'text-emerald-300',
    chipClass: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
  },
  RELEASE: {
    label: 'Release',
    iconClass: 'text-amber-300',
    chipClass: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
  },
};

export function statusMeta(status: string): StatusMeta {
  return STATUS_META[status as ItemStatus] ?? STATUS_META.BACKLOG;
}

export function priorityMeta(priority: string): PriorityMeta {
  return PRIORITY_META[priority as ItemPriority] ?? PRIORITY_META.MEDIUM;
}

export function typeMeta(type: string): TypeMeta {
  return TYPE_META[type as ItemType] ?? TYPE_META.ISSUE;
}

export function formatStatusLabel(status: string): string {
  return statusMeta(status).label;
}

export function formatPriorityLabel(priority: string): string {
  return priorityMeta(priority).label;
}

export function formatTypeLabel(type: string): string {
  return typeMeta(type).label;
}
