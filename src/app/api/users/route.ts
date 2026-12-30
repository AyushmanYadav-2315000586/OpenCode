import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { handleApiError, requireUserId } from '@/lib/api';
import { publicUserSelect } from '@/lib/items';

export async function GET() {
  try {
    await requireUserId();

    const users = await prisma.user.findMany({
      select: publicUserSelect,
      orderBy: { email: 'asc' },
    });

    return NextResponse.json({ users });
  } catch (error) {
    return handleApiError(error, 'Get users error');
  }
}
