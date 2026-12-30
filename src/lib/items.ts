import { Prisma } from '@prisma/client';
import type { ItemFilters } from '@/lib/validations';

export const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  avatarUrl: true,
} satisfies Prisma.UserSelect;

export const itemInclude = {
  assignee: { select: publicUserSelect },
  reporter: { select: publicUserSelect },
  project: true,
  labels: { orderBy: { name: 'asc' } },
  _count: { select: { comments: true } },
} satisfies Prisma.ItemInclude;

export const commentInclude = {
  author: { select: publicUserSelect },
} satisfies Prisma.CommentInclude;

export function buildItemWhere(
  filters: Partial<ItemFilters>,
  userId: string
): Prisma.ItemWhereInput {
  const and: Prisma.ItemWhereInput[] = [];

  if (filters.status) and.push({ status: filters.status });
  if (filters.priority) and.push({ priority: filters.priority });
  if (filters.type) and.push({ type: filters.type });
  if (filters.projectId) and.push({ projectId: filters.projectId });
  if (filters.assigneeId) and.push({ assigneeId: filters.assigneeId });

  if (filters.filter === 'mine') {
    and.push({ assigneeId: userId });
  } else if (filters.filter === 'reported') {
    and.push({ reporterId: userId });
  }

  const search = filters.search?.trim();
  if (search) {
    and.push({
      OR: [
        { title: { contains: search } },
        { description: { contains: search } },
        { project: { name: { contains: search } } },
        { project: { key: { contains: search } } },
      ],
    });
  }

  return and.length > 0 ? { AND: and } : {};
}
