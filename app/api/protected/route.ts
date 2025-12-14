import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/middleware/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);

    return NextResponse.json(
      {
        message: 'Access granted to protected resource',
        user: {
          id: user.id,
          email: user.email
        }
      },
      { status: 200 }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Authentication failed';
    
    return NextResponse.json(
      {
        error: errorMessage,
        code: 'UNAUTHORIZED'
      },
      { status: 401 }
    );
  }
}
