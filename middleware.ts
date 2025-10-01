import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  // Get the pathname of the request (e.g. /admin/posts)
  const path = request.nextUrl.pathname;

  // Define protected routes by role
  const adminRoutes = [
    '/admin',
    '/admin/posts',
    '/admin/users',
    '/admin/analytics',
    '/admin/settings',
    '/admin/roles',
    '/admin/newsletter'
  ];

  const authorRoutes = [
    '/author',
    '/author/posts',
    '/author/dashboard'
  ];

  const readerRoutes = [
    '/profile'
  ];

  // Check if the current path is a protected route
  const isAdminRoute = adminRoutes.some(route => path.startsWith(route));
  const isAuthorRoute = authorRoutes.some(route => path.startsWith(route));
  const isReaderRoute = readerRoutes.some(route => path.startsWith(route));
  const isProtectedRoute = isAdminRoute || isAuthorRoute || isReaderRoute;

  if (isProtectedRoute) {
    // Get the user token from cookies
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      // Redirect to login if no token
      return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
      // Validate the session
      const response = await fetch(`${request.nextUrl.origin}/api/auth/validate-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      if (!response.ok) {
        // If session is invalid, redirect to login
        return NextResponse.redirect(new URL('/login', request.url));
      }

      const sessionData = await response.json();

      // Role-based access control
      if (isAdminRoute && sessionData.user.role !== 'admin') {
        // Special case: allow authors to access admin posts
        if (path.startsWith('/admin/posts') && sessionData.user.role === 'author') {
          // Allow authors to access admin posts
        } else {
          // Redirect non-admin users to their appropriate dashboard
          if (sessionData.user.role === 'author') {
            return NextResponse.redirect(new URL('/author', request.url));
          } else {
            return NextResponse.redirect(new URL('/', request.url));
          }
        }
      }

      if (isAuthorRoute && !['admin', 'author'].includes(sessionData.user.role)) {
        // Redirect non-author users to home or login
        if (sessionData.user.role === 'reader') {
          return NextResponse.redirect(new URL('/', request.url));
        } else {
          return NextResponse.redirect(new URL('/login', request.url));
        }
      }

      if (isReaderRoute && !['admin', 'author', 'reader'].includes(sessionData.user.role)) {
        // Redirect users without proper role to login
        return NextResponse.redirect(new URL('/login', request.url));
      }

    } catch (error) {
      // If validation fails, redirect to login
      console.error('Session validation error:', error);
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};