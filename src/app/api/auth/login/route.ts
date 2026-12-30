import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword } from '@/lib/auth';
import { createSession } from '@/lib/session';
import { loginSchema } from '@/lib/validations';
import { ApiError, handleApiError, parseJsonBody } from '@/lib/api';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

// A valid Argon2id hash used to equalize response timing when an email is unknown.
const DUMMY_PASSWORD_HASH =
  '$argon2id$v=19$m=19456,t=2,p=1$l/Ev/g9BK32qX8s9iHt+QQ$r1axqINEshLDmCgOj+IWI2G5wldVEbNWwKJ5NI25I7E';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const body = await parseJsonBody(request);
    const validated = loginSchema.parse(body);

    const limit = checkRateLimit(`login:${ip}:${validated.email}`, 10, 5 * 60 * 1000);
    if (!limit.ok) {
      throw new ApiError(429, 'Too many login attempts. Please try again later.');
    }

    const user = await prisma.user.findUnique({
      where: { email: validated.email },
    });

    const isValid = await verifyPassword(
      validated.password,
      user?.passwordHash ?? DUMMY_PASSWORD_HASH
    );

    if (!user || !isValid) {
      throw new ApiError(401, 'Invalid email or password');
    }

    await createSession(user.id, user.email, user.name ?? undefined);

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
      },
    });
  } catch (error) {
    return handleApiError(error, 'Login error');
  }
}
