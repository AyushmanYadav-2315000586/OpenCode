'use client';

import {
  useQuery,
  useMutation,
  useQueryClient,
  type QueryKey,
} from '@tanstack/react-query';
import { ItemFilters, CreateItemInput, UpdateItemInput } from '@/lib/validations';
import { ItemWithRelations, PaginatedResponse } from '@/types';

type ApiError = Error & { status?: number; details?: { path: string; message: string }[] };

async function parseResponse<T>(res: Response): Promise<T> {
  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    // ignore empty/non-JSON responses
  }

  if (!res.ok) {
    const data = (payload ?? {}) as {
      error?: string;
      details?: { path: string; message: string }[];
    };
    let message = data.error || 'Request failed';
    if (Array.isArray(data.details) && data.details.length > 0) {
      message += ': ' + data.details.map((d) => d.message).join(', ');
    }
    const error = new Error(message) as ApiError;
    error.status = res.status;
    error.details = data.details;
    throw error;
  }

  return payload as T;
}

async function fetchItems(filters: ItemFilters): Promise<PaginatedResponse<ItemWithRelations>> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, String(value));
    }
  });
  const res = await fetch('/api/items?' + params.toString());
  return parseResponse<PaginatedResponse<ItemWithRelations>>(res);
}

export async function fetchItem(id: string): Promise<{ item: ItemWithRelations }> {
  const res = await fetch('/api/items/' + id);
  return parseResponse<{ item: ItemWithRelations }>(res);
}

async function fetchStats() {
  const res = await fetch('/api/items/stats');
  return parseResponse<{
    total: number;
    myItems: number;
    reportedItems: number;
    byStatus: { status: string; count: number }[];
    byPriority: { priority: string; count: number }[];
    byType: { type: string; count: number }[];
  }>(res);
}

export type ItemStats = Awaited<ReturnType<typeof fetchStats>>;

async function createItem(data: CreateItemInput) {
  const res = await fetch('/api/items', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return parseResponse<{ item: ItemWithRelations }>(res);
}

async function updateItem({ id, data }: { id: string; data: UpdateItemInput }) {
  const res = await fetch('/api/items/' + id, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return parseResponse<{ item: ItemWithRelations }>(res);
}

async function deleteItem(id: string) {
  const res = await fetch('/api/items/' + id, { method: 'DELETE' });
  return parseResponse<{ success: boolean }>(res);
}

function applyOptimisticPatch(
  item: ItemWithRelations,
  data: UpdateItemInput
): ItemWithRelations {
  const next: ItemWithRelations = { ...item };
  if (data.title !== undefined) next.title = data.title;
  if (data.description !== undefined) next.description = data.description ?? null;
  if (data.status !== undefined) next.status = data.status;
  if (data.priority !== undefined) next.priority = data.priority;
  if (data.type !== undefined) next.type = data.type;
  if (data.assigneeId !== undefined) next.assigneeId = data.assigneeId;
  if (data.projectId !== undefined) next.projectId = data.projectId;
  if (data.dueDate !== undefined) {
    next.dueDate = data.dueDate ? new Date(data.dueDate) : null;
  }
  return next;
}

export function useItems(filters: ItemFilters) {
  return useQuery({
    queryKey: ['items', filters],
    queryFn: () => fetchItems(filters),
    placeholderData: (previousData) => previousData,
  });
}

export function useItem(id: string, enabled = true) {
  return useQuery({
    queryKey: ['item', id],
    queryFn: () => fetchItem(id),
    enabled: enabled && !!id,
  });
}

export function useStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: fetchStats,
  });
}

export function useCreateItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createItem,
    onSuccess: (result) => {
      queryClient.setQueryData(['item', result.item.id], result);
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}

export function useUpdateItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateItem,
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ['item', id] });
      const previousItem = queryClient.getQueryData<{ item: ItemWithRelations }>(['item', id]);
      const previousLists = queryClient.getQueriesData<PaginatedResponse<ItemWithRelations>>({
        queryKey: ['items'],
      });

      if (previousItem) {
        queryClient.setQueryData(['item', id], {
          item: applyOptimisticPatch(previousItem.item, data),
        });
      }

      previousLists.forEach(([key, list]) => {
        if (!list || !Array.isArray(list.data)) return;
        queryClient.setQueryData<PaginatedResponse<ItemWithRelations>>(key, {
          ...list,
          data: list.data.map((item) =>
            item.id === id ? applyOptimisticPatch(item, data) : item
          ),
        });
      });

      return { previousItem, previousLists };
    },
    onError: (_err, { id }, context) => {
      if (context?.previousItem) {
        queryClient.setQueryData(['item', id], context.previousItem);
      }
      context?.previousLists?.forEach(([key, list]) => {
        queryClient.setQueryData(key as QueryKey, list);
      });
    },
    onSuccess: (result) => {
      queryClient.setQueryData(['item', result.item.id], result);
    },
    onSettled: (_data, _error, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['item', id] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}

export function useDeleteItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteItem,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['items'] });
      const previousLists = queryClient.getQueriesData<PaginatedResponse<ItemWithRelations>>({
        queryKey: ['items'],
      });

      previousLists.forEach(([key, list]) => {
        if (!list || !Array.isArray(list.data)) return;
        queryClient.setQueryData<PaginatedResponse<ItemWithRelations>>(key, {
          ...list,
          data: list.data.filter((item) => item.id !== id),
          total: Math.max(0, list.total - 1),
        });
      });

      return { previousLists };
    },
    onError: (_err, _id, context) => {
      context?.previousLists?.forEach(([key, list]) => {
        queryClient.setQueryData(key as QueryKey, list);
      });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ['item', id] });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}
