import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getIronSession } from 'iron-session';
import { sessionOptions, SessionData } from '@/lib/session';

const publicPages = new Set(['/', '/login', '/register']);
const publicApiPrefixes = ['/api/auth/login', '/api/auth/register', '/api/auth/me'];

function isPublicApi(pathname: string) {
  return publicApiPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + '/')
  );
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const response = NextResponse.next();

  const cookieStore = {
    getAll: () => request.cookies.getAll(),
    set: (name: string, value: string, options: Record<string, unknown>) => {
      response.cookies.set(name, value, options);
    },
    get: (name: string) => request.cookies.get(name),
    delete: (name: string) => response.cookies.delete(name),
  };

  if (pathname.startsWith('/api') && isPublicApi(pathname)) {
    return response;
  }

  if (publicPages.has(pathname)) {
    if (pathname === '/login' || pathname === '/register') {
      // If already signed in, skip the auth pages.
      const session = await getIronSession<SessionData>(cookieStore, sessionOptions);
      if (session.userId) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }
    return response;
  }

  const session = await getIronSession<SessionData>(cookieStore, sessionOptions);

  if (!session.userId) {
    if (pathname.startsWith('/api')) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico)$).*)',
  ],
};
