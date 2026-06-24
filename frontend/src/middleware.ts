import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// ── Config ────────────────────────────────────────────────────

const COOKIE_KEY = 'fiq_token';

const PUBLIC_PATHS  = ['/login', '/register', '/track', '/api'];
const ADMIN_PATHS   = ['/dashboard', '/shipments', '/vehicles', '/drivers',
                       '/customers', '/billing', '/analytics', '/settings'];
const DRIVER_PATHS  = ['/driver'];

// ── JWT decode (edge-safe, no crypto) ────────────────────────

interface TokenPayload {
  sub:   string;
  email: string;
  role:  string;
  exp:   number;
}

function decodeToken(token: string): TokenPayload | null {
  try {
    const [, payload] = token.split('.');
    // atob works in Edge runtime
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json) as TokenPayload;
  } catch {
    return null;
  }
}

function isExpired(payload: TokenPayload): boolean {
  return payload.exp * 1000 < Date.now();
}

// ── Middleware ────────────────────────────────────────────────

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── Allow public paths unconditionally ────────────────────
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // ── Read token from cookie ────────────────────────────────
  const token   = request.cookies.get(COOKIE_KEY)?.value;
  const loginUrl = new URL('/login', request.url);

  if (!token) {
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // ── Decode payload ────────────────────────────────────────
  const payload = decodeToken(token);

  if (!payload || isExpired(payload)) {
    const response = NextResponse.redirect(loginUrl);
    // Clear stale cookie
    response.cookies.delete(COOKIE_KEY);
    return response;
  }

  const role = payload.role;

  // ── Admin-only routes ─────────────────────────────────────
  if (ADMIN_PATHS.some((p) => pathname.startsWith(p))) {
    if (role !== 'ADMIN' && role !== 'SUPER_ADMIN' && role !== 'DISPATCHER') {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
  }

  // ── Driver-only routes ────────────────────────────────────
  if (DRIVER_PATHS.some((p) => pathname.startsWith(p))) {
    if (role !== 'DRIVER') {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
  }

  // ── Inject user info in request headers (for Server Components) ──
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-user-id',   payload.sub);
  requestHeaders.set('x-user-role', role);
  requestHeaders.set('x-user-email', payload.email);

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    /*
     * Match all paths EXCEPT:
     * - _next/static   (static files)
     * - _next/image    (image optimization)
     * - favicon.ico
     * - public assets  (.svg, .png, .jpg, .ico, .webp)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
