import { NextRequest } from 'next/server';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { UserPayload } from '@/types/auth';

export interface AuthenticatedRequest extends NextRequest {
  user?: UserPayload;
}

export async function requireAuth(request: NextRequest): Promise<UserPayload> {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader) {
    throw new Error('Authorization header is required');
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    throw new Error('Invalid authorization header format. Expected: Bearer <token>');
  }

  const token = parts[1];
  const user = verifyAccessToken(token);

  if (!user) {
    throw new Error('Invalid or expired token');
  }

  return user;
}

export async function optionalAuth(request: NextRequest): Promise<UserPayload | null> {
  try {
    return await requireAuth(request);
  } catch {
    return null;
  }
}

export function createAuthResponse(statusCode: number, message: string, code?: string) {
  return Response.json(
    {
      error: message,
      code
    },
    { status: statusCode }
  );
}
