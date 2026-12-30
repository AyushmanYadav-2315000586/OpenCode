import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { getSession } from '@/lib/session';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function jsonError(status: number, message: string, details?: unknown) {
  return NextResponse.json(
    details === undefined ? { error: message } : { error: message, details },
    { status }
  );
}

export async function requireUserId(): Promise<string> {
  const session = await getSession();
  if (!session.userId) {
    throw new ApiError(401, 'Not authenticated');
  }
  return session.userId;
}

export async function parseJsonBody(request: Request): Promise<unknown> {
  try {
    const body: unknown = await request.json();
    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
      throw new ApiError(400, 'Request body must be a JSON object');
    }
    return body;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, 'Invalid JSON body');
  }
}

export function handleApiError(error: unknown, context: string) {
  if (error instanceof ApiError) {
    return jsonError(error.status, error.message, error.details);
  }

  if (error instanceof ZodError) {
    return jsonError(
      400,
      'Validation failed',
      error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }))
    );
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        return jsonError(409, 'A record with that value already exists');
      case 'P2025':
        return jsonError(400, 'One or more referenced records were not found');
      case 'P2003':
      case 'P2014':
        return jsonError(400, 'Invalid reference');
      case 'P2023':
        return jsonError(400, 'Invalid identifier');
    }
  }

  console.error(`${context}:`, error);
  return jsonError(500, 'Internal server error');
}
