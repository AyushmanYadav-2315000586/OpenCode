import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { updateProfileSchema } from '@/lib/validations';
import { ApiError, handleApiError, parseJsonBody } from '@/lib/api';

export async function GET() {
  try {
    const session = await getSession();

    if (!session.userId) {
      throw new ApiError(401, 'Not authenticated');
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new ApiError(401, 'Session is no longer valid');
    }

    return NextResponse.json({ user });
  } catch (error) {
    return handleApiError(error, 'Me error');
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session.userId) {
      throw new ApiError(401, 'Not authenticated');
    }

    const body = await parseJsonBody(request);
    const validated = updateProfileSchema.parse(body);

    const user = await prisma.user.update({
      where: { id: session.userId },
      data: { name: validated.name },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        createdAt: true,
      },
    });

    session.name = user.name ?? undefined;
    await session.save();

    return NextResponse.json({ user });
  } catch (error) {
    return handleApiError(error, 'Update profile error');
  }
}
