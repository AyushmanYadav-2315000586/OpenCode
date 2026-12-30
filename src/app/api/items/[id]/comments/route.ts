import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { commentSchema } from '@/lib/validations';
import { ApiError, handleApiError, parseJsonBody, requireUserId } from '@/lib/api';
import { commentInclude } from '@/lib/items';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireUserId();
    const { id } = await params;

    const item = await prisma.item.findUnique({ where: { id }, select: { id: true } });
    if (!item) {
      throw new ApiError(404, 'Item not found');
    }

    const comments = await prisma.comment.findMany({
      where: { itemId: id },
      include: commentInclude,
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ comments });
  } catch (error) {
    return handleApiError(error, 'Get comments error');
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id } = await params;

    const item = await prisma.item.findUnique({ where: { id }, select: { id: true } });
    if (!item) {
      throw new ApiError(404, 'Item not found');
    }

    const body = await parseJsonBody(request);
    const validated = commentSchema.parse(body);

    const comment = await prisma.comment.create({
      data: {
        content: validated.content,
        itemId: id,
        authorId: userId,
      },
      include: commentInclude,
    });

    return NextResponse.json({ comment }, { status: 201 });
  } catch (error) {
    return handleApiError(error, 'Create comment error');
  }
}
