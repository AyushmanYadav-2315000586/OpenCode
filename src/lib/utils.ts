import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(date: Date | string): string {
  return new Date(date).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeTime(date: Date | string): string {
  const now = new Date();
  const then = new Date(date);
  const diffMs = then.getTime() - now.getTime();
  const absMs = Math.abs(diffMs);
  const mins = Math.floor(absMs / 60000);
  const hours = Math.floor(absMs / 3600000);
  const days = Math.floor(absMs / 86400000);

  const format = (value: number, unit: string) =>
    diffMs < 0 ? `${value}${unit} ago` : `in ${value}${unit}`;

  if (mins < 1) return 'just now';
  if (mins < 60) return format(mins, 'm');
  if (hours < 24) return format(hours, 'h');
  if (days < 7) return format(days, 'd');
  return formatDate(date);
}

export function toDateTimeLocalValue(date: Date | string | null | undefined): string {
  if (!date) return '';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function isOverdue(
  date: Date | string | null | undefined,
  status?: string | null
): boolean {
  if (!date) return false;
  if (status === 'DONE' || status === 'CANCELLED') return false;
  const value = date instanceof Date ? date : new Date(date);
  return value.getTime() < Date.now();
}

export function getInitials(value?: string | null): string {
  if (!value) return '?';
  return value
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : plural ?? singular + 's';
}
