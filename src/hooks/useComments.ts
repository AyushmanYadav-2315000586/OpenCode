'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CommentWithAuthor } from '@/types';

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || 'Request failed');
  }
  return data as T;
}

async function fetchComments(itemId: string): Promise<{ comments: CommentWithAuthor[] }> {
  const res = await fetch(`/api/items/${itemId}/comments`);
  return parseJson(res);
}

async function addComment({ itemId, content }: { itemId: string; content: string }) {
  const res = await fetch(`/api/items/${itemId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
  return parseJson<{ comment: CommentWithAuthor }>(res);
}

async function deleteComment(commentId: string) {
  const res = await fetch(`/api/comments/${commentId}`, { method: 'DELETE' });
  return parseJson<{ success: boolean }>(res);
}

export function useItemComments(itemId: string) {
  return useQuery({
    queryKey: ['comments', itemId],
    queryFn: () => fetchComments(itemId),
    enabled: !!itemId,
  });
}

export function useAddComment(itemId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (content: string) => addComment({ itemId, content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', itemId] });
      queryClient.invalidateQueries({ queryKey: ['item', itemId] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });
}

export function useDeleteComment(itemId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', itemId] });
      queryClient.invalidateQueries({ queryKey: ['item', itemId] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });
}
