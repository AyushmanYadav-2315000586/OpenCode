'use client';

import {
  Bug,
  CheckSquare,
  CircleAlert,
  Package,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import type { Project, Label } from '@prisma/client';
import { cn } from '@/lib/utils';
import { priorityMeta, statusMeta, typeMeta } from '@/lib/constants';

const TYPE_ICONS: Record<string, LucideIcon> = {
  ISSUE: CircleAlert,
  BUG: Bug,
  FEATURE: Sparkles,
  TASK: CheckSquare,
  RELEASE: Package,
};

export function TypeIcon({ type, className }: { type: string; className?: string }) {
  const Icon = TYPE_ICONS[type] ?? CircleAlert;
  return <Icon className={cn('h-4 w-4', typeMeta(type).iconClass, className)} />;
}

export function StatusPill({ status, className }: { status: string; className?: string }) {
  const meta = statusMeta(status);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-5',
        meta.pill,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
      {meta.label}
    </span>
  );
}

export function PriorityPill({ priority, className }: { priority: string; className?: string }) {
  const meta = priorityMeta(priority);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-5',
        meta.pill,
        className
      )}
    >
      <span className='flex items-end gap-[2px]' aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={cn(
              'w-[2.5px] rounded-sm',
              i < meta.bars ? meta.dot : 'bg-current opacity-20'
            )}
            style={{ height: 4 + i * 2 }}
          />
        ))}
      </span>
      {meta.label}
    </span>
  );
}

export function TypePill({ type, className }: { type: string; className?: string }) {
  const meta = typeMeta(type);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-5',
        meta.chipClass,
        className
      )}
    >
      <TypeIcon type={type} className='h-3 w-3' />
      {meta.label}
    </span>
  );
}

export function ProjectChip({ project, className }: { project: Project; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium leading-5',
        className
      )}
      style={{
        borderColor: project.color + '55',
        backgroundColor: project.color + '18',
        color: project.color,
      }}
    >
      <span className='h-1.5 w-1.5 rounded-full' style={{ backgroundColor: project.color }} />
      {project.key}
    </span>
  );
}

export function LabelPill({ label, className }: { label: Label; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-5',
        className
      )}
      style={{
        borderColor: label.color + '45',
        backgroundColor: label.color + '14',
        color: label.color,
      }}
    >
      {label.name}
    </span>
  );
}
