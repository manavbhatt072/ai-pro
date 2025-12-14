import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyAccessToken } from '@/lib/auth/jwt';

/**
 * Example Next.js middleware for protecting routes
 * 
 * To use this middleware:
 * 1. Rename this file to `middleware.ts`
 * 2. Adjust the matcher config to match your protected routes
 * 
 * This middleware will:
 * - Check for valid JWT tokens on protected routes
 * - Redirect to login if token is missing or invalid
 * - Allow access if token is valid
 */

export function middleware(request: NextRequest) {
  const protectedPaths = ['/dashboard', '/profile', '/settings'];
  
  const isProtectedPath = protectedPaths.some(path => 
    request.nextUrl.pathname.startsWith(path)
  );

  if (!isProtectedPath) {
    return NextResponse.next();
  }

  const authHeader = request.headers.get('authorization');
  const token = authHeader?.split(' ')[1];

  if (!token) {
    return NextResponse.json(
      { error: 'Authentication required' },
      { status: 401 }
    );
  }

  const user = verifyAccessToken(token);

  if (!user) {
    return NextResponse.json(
      { error: 'Invalid or expired token' },
      { status: 401 }
    );
  }

  const response = NextResponse.next();
  response.headers.set('x-user-id', user.id);
  response.headers.set('x-user-email', user.email);
  
  return response;
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/profile/:path*',
    '/settings/:path*',
  ],
};
