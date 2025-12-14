import { NextRequest, NextResponse } from 'next/server';
import { refresh, AuthError } from '@/lib/auth/service';
import { RefreshRequest } from '@/types/auth';

export async function POST(request: NextRequest) {
  try {
    const body: RefreshRequest = await request.json();
    const { refreshToken } = body;

    const tokens = await refresh(refreshToken);

    return NextResponse.json(
      {
        message: 'Token refreshed successfully',
        ...tokens
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.code
        },
        { status: error.statusCode }
      );
    }

    console.error('Refresh error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      },
      { status: 500 }
    );
  }
}
