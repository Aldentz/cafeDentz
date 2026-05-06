import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback-secret');

// Routes yang butuh login
const protectedRoutes = [
  '/dashboard',
  '/orders',
  '/payment',
  '/menu-management',
  '/categories',
  '/catalog',
  '/qr-codes',
  '/tables',
  '/users',
  '/settings',
  '/kitchen',
];

// Routes berdasarkan role
const roleRoutes = {
  kasir: ['/orders', '/payment', '/dashboard'],
  admin: ['/dashboard', '/orders', '/payment', '/menu-management', '/categories', '/catalog', '/qr-codes', '/tables'],
  developer: ['/dashboard', '/orders', '/payment', '/menu-management', '/categories', '/catalog', '/qr-codes', '/tables', '/users', '/settings', '/kitchen'],
  dapur: ['/kitchen'],
};

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Skip public routes
  if (
    pathname === '/login' ||
    pathname.startsWith('/scan') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/uploads') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  // Check auth token
  const token = request.cookies.get('auth_token')?.value;

  // Redirect root to appropriate page
  if (pathname === '/') {
    if (token) {
      try {
        const { payload } = await jwtVerify(token, JWT_SECRET);
        if (payload.role === 'kasir') {
          return NextResponse.redirect(new URL('/orders', request.url));
        }
        if (payload.role === 'dapur') {
          return NextResponse.redirect(new URL('/kitchen', request.url));
        }
        return NextResponse.redirect(new URL('/dashboard', request.url));
      } catch {
        return NextResponse.redirect(new URL('/login', request.url));
      }
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Check if route is protected
  const isProtected = protectedRoutes.some(route => pathname.startsWith(route));

  if (isProtected) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      const userRole = payload.role;

      // Check role access
      const allowedRoutes = roleRoutes[userRole] || [];
      const hasAccess = allowedRoutes.some(route => pathname.startsWith(route));

      if (!hasAccess) {
        // Redirect to their default page
        if (userRole === 'kasir') {
          return NextResponse.redirect(new URL('/orders', request.url));
        }
        if (userRole === 'dapur') {
          return NextResponse.redirect(new URL('/kitchen', request.url));
        }
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }

      return NextResponse.next();
    } catch {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
