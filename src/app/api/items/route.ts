import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createItemSchema, itemFiltersSchema } from '@/lib/validations';
import { handleApiError, parseJsonBody, requireUserId } from '@/lib/api';
import { buildItemWhere, itemInclude } from '@/lib/items';

export async function GET(request: NextRequest) {
  try {
    const userId = await requireUserId();

    const { searchParams } = new URL(request.url);
    const filters = itemFiltersSchema.parse({
      status: searchParams.get('status') || undefined,
      priority: searchParams.get('priority') || undefined,
      type: searchParams.get('type') || undefined,
      assigneeId: searchParams.get('assigneeId') || undefined,
      projectId: searchParams.get('projectId') || undefined,
      filter: searchParams.get('filter') || undefined,
      search: searchParams.get('search') || undefined,
      page: searchParams.get('page') || undefined,
      limit: searchParams.get('limit') || undefined,
    });

    const where = buildItemWhere(filters, userId);
    const skip = (filters.page - 1) * filters.limit;

    const [items, total] = await Promise.all([
      prisma.item.findMany({
        where,
        include: itemInclude,
        orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
        skip,
        take: filters.limit,
      }),
      prisma.item.count({ where }),
    ]);

    return NextResponse.json({
      data: items,
      total,
      page: filters.page,
      limit: filters.limit,
      totalPages: Math.ceil(total / filters.limit),
    });
  } catch (error) {
    return handleApiError(error, 'Get items error');
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await requireUserId();

    const body = await parseJsonBody(request);
    const validated = createItemSchema.parse(body);

    const item = await prisma.item.create({
      data: {
        title: validated.title,
        description: validated.description?.trim() ? validated.description : null,
        status: validated.status ?? 'BACKLOG',
        priority: validated.priority ?? 'MEDIUM',
        type: validated.type ?? 'ISSUE',
        assigneeId: validated.assigneeId ?? null,
        reporterId: userId,
        projectId: validated.projectId ?? null,
        dueDate: validated.dueDate ? new Date(validated.dueDate) : null,
        labels: validated.labelIds?.length
          ? { connect: Array.from(new Set(validated.labelIds)).map((id) => ({ id })) }
          : undefined,
      },
      include: itemInclude,
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return handleApiError(error, 'Create item error');
  }
}
