import { getIronSession, IronSession } from 'iron-session';
import { cookies } from 'next/headers';

export interface SessionData {
  userId?: string;
  email?: string;
  name?: string;
}

export const sessionOptions = {
  password: process.env.SESSION_SECRET!,
  cookieName: 'pulseboard-session',
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    maxAge: 60 * 60 * 24 * 30, // 30 days
    path: '/',
  },
};

export async function getSession(): Promise<IronSession<SessionData>> {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}

export async function createSession(userId: string, email: string, name?: string) {
  const session = await getSession();
  session.userId = userId;
  session.email = email;
  session.name = name;
  await session.save();
}

export async function destroySession() {
  const session = await getSession();
  await session.destroy();
}
