import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ApiError, handleApiError, requireUserId } from '@/lib/api';

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id } = await params;

    const comment = await prisma.comment.findUnique({
      where: { id },
      select: {
        id: true,
        authorId: true,
        item: { select: { reporterId: true } },
      },
    });

    if (!comment) {
      throw new ApiError(404, 'Comment not found');
    }

    const canDelete = comment.authorId === userId || comment.item.reporterId === userId;
    if (!canDelete) {
      throw new ApiError(403, 'You do not have permission to delete this comment');
    }

    await prisma.comment.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, 'Delete comment error');
  }
}
