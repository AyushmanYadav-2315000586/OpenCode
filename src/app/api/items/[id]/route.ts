import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { updateItemSchema } from '@/lib/validations';
import { ApiError, handleApiError, parseJsonBody, requireUserId } from '@/lib/api';
import { itemInclude } from '@/lib/items';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireUserId();
    const { id } = await params;

    const item = await prisma.item.findUnique({
      where: { id },
      include: itemInclude,
    });

    if (!item) {
      throw new ApiError(404, 'Item not found');
    }

    return NextResponse.json({ item });
  } catch (error) {
    return handleApiError(error, 'Get item error');
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id } = await params;

    const body = await parseJsonBody(request);
    const validated = updateItemSchema.parse(body);

    const existingItem = await prisma.item.findUnique({
      where: { id },
      select: { id: true, reporterId: true, assigneeId: true },
    });

    if (!existingItem) {
      throw new ApiError(404, 'Item not found');
    }

    const canUpdate =
      existingItem.reporterId === userId || existingItem.assigneeId === userId;

    if (!canUpdate) {
      throw new ApiError(403, 'You do not have permission to update this item');
    }

    const data: Prisma.ItemUncheckedUpdateInput = {};

    if (validated.title !== undefined) data.title = validated.title;
    if (validated.description !== undefined) {
      data.description = validated.description?.trim() ? validated.description : null;
    }
    if (validated.status !== undefined) data.status = validated.status;
    if (validated.priority !== undefined) data.priority = validated.priority;
    if (validated.type !== undefined) data.type = validated.type;
    if (validated.assigneeId !== undefined) data.assigneeId = validated.assigneeId;
    if (validated.projectId !== undefined) data.projectId = validated.projectId;
    if (validated.dueDate !== undefined) {
      data.dueDate = validated.dueDate ? new Date(validated.dueDate) : null;
    }
    if (validated.labelIds !== undefined) {
      data.labels = {
        set: Array.from(new Set(validated.labelIds)).map((labelId) => ({ id: labelId })),
      };
    }

    const item = await prisma.item.update({
      where: { id },
      data,
      include: itemInclude,
    });

    return NextResponse.json({ item });
  } catch (error) {
    return handleApiError(error, 'Update item error');
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id } = await params;

    const existingItem = await prisma.item.findUnique({
      where: { id },
      select: { id: true, reporterId: true },
    });

    if (!existingItem) {
      throw new ApiError(404, 'Item not found');
    }

    if (existingItem.reporterId !== userId) {
      throw new ApiError(403, 'Only the reporter can delete this item');
    }

    await prisma.item.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, 'Delete item error');
  }
}
