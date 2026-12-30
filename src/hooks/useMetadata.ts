'use client';

import { useQuery } from '@tanstack/react-query';
import type { LabelWithCount, ProjectWithCount, PublicUser } from '@/types';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || 'Request failed');
  }
  return data as T;
}

export function useProjects() {
  return useQuery({
    queryKey: ['projects'],
    queryFn: () => fetchJson<{ projects: ProjectWithCount[] }>('/api/projects'),
  });
}

export function useLabels() {
  return useQuery({
    queryKey: ['labels'],
    queryFn: () => fetchJson<{ labels: LabelWithCount[] }>('/api/labels'),
  });
}

export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => fetchJson<{ users: PublicUser[] }>('/api/users'),
  });
}
