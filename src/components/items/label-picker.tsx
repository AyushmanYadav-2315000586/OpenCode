'use client';

import { Check } from 'lucide-react';
import type { LabelWithCount } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface LabelPickerProps {
  labels: LabelWithCount[];
  selected: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
  loading?: boolean;
}

export function LabelPicker({
  labels,
  selected,
  onChange,
  disabled = false,
  loading = false,
}: LabelPickerProps) {
  if (loading) {
    return (
      <div className='flex flex-wrap gap-2'>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className='h-8 w-20 rounded-full' />
        ))}
      </div>
    );
  }

  if (labels.length === 0) {
    return (
      <p className='rounded-lg border border-dashed border-white/10 px-3 py-2.5 text-xs text-muted-foreground'>
        No labels available yet.
      </p>
    );
  }

  const toggle = (id: string) => {
    onChange(
      selected.includes(id)
        ? selected.filter((value) => value !== id)
        : [...selected, id]
    );
  };

  return (
    <div className='flex flex-wrap gap-2' role='group' aria-label='Labels'>
      {labels.map((label) => {
        const active = selected.includes(label.id);
        return (
          <button
            key={label.id}
            type='button'
            aria-pressed={active}
            disabled={disabled}
            onClick={() => toggle(label.id)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all disabled:pointer-events-none disabled:opacity-50',
              active
                ? 'shadow-[0_0_0_1px_rgba(255,255,255,0.05)]'
                : 'border-white/10 bg-white/[0.02] text-slate-300 hover:border-white/20 hover:bg-white/[0.05]'
            )}
            style={
              active
                ? {
                    borderColor: label.color + '80',
                    backgroundColor: label.color + '24',
                    color: label.color,
                  }
                : undefined
            }
          >
            {active ? (
              <Check className='h-3 w-3' />
            ) : (
              <span
                className='h-1.5 w-1.5 rounded-full'
                style={{ backgroundColor: label.color }}
              />
            )}
            {label.name}
          </button>
        );
      })}
    </div>
  );
}
