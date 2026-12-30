import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { handleApiError, requireUserId } from '@/lib/api';

export async function GET() {
  try {
    await requireUserId();

    const projects = await prisma.project.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { items: true } } },
    });

    return NextResponse.json({ projects });
  } catch (error) {
    return handleApiError(error, 'Get projects error');
  }
}
