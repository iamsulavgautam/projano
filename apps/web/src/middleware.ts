import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const TOKEN_COOKIE = 'projano_token';

const ADMIN_PATHS = ['/admin/dashboard', '/admin/clients', '/admin/projects', '/admin/notifications'];
const CLIENT_PATHS = ['/dashboard', '/projects', '/notifications'];

export function middleware(request: NextRequest) {
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  const { pathname } = request.nextUrl;

  const isAdminPath = ADMIN_PATHS.some((p) => pathname.startsWith(p));
  const isClientPath = CLIENT_PATHS.some((p) => pathname.startsWith(p));

  if ((isAdminPath || isClientPath) && !token) {
    const loginPath = isAdminPath ? '/admin/login' : '/login';
    return NextResponse.redirect(new URL(loginPath, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/dashboard/:path*',
    '/admin/clients/:path*',
    '/admin/projects/:path*',
    '/admin/notifications/:path*',
    '/dashboard/:path*',
    '/projects',
    '/projects/:path*',
    '/notifications/:path*',
  ],
};
