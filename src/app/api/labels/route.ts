import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { handleApiError, requireUserId } from '@/lib/api';

export async function GET() {
  try {
    await requireUserId();

    const labels = await prisma.label.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { items: true } } },
    });

    return NextResponse.json({ labels });
  } catch (error) {
    return handleApiError(error, 'Get labels error');
  }
}
