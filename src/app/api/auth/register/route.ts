import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth';
import { createSession } from '@/lib/session';
import { registerSchema } from '@/lib/validations';
import { ApiError, handleApiError, parseJsonBody } from '@/lib/api';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`register:${ip}`, 10, 10 * 60 * 1000);
    if (!limit.ok) {
      throw new ApiError(429, 'Too many registration attempts. Please try again later.');
    }

    const body = await parseJsonBody(request);
    const validated = registerSchema.parse(body);

    const existingUser = await prisma.user.findUnique({
      where: { email: validated.email },
      select: { id: true },
    });

    if (existingUser) {
      throw new ApiError(409, 'An account with this email already exists');
    }

    const passwordHash = await hashPassword(validated.password);

    const user = await prisma.user.create({
      data: {
        email: validated.email,
        passwordHash,
        name: validated.name ?? null,
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        createdAt: true,
      },
    });

    await createSession(user.id, user.email, user.name ?? undefined);

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    return handleApiError(error, 'Registration error');
  }
}
