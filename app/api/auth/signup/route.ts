import { NextRequest, NextResponse } from 'next/server';
import { signup, AuthError } from '@/lib/auth/service';
import { SignupRequest } from '@/types/auth';

export async function POST(request: NextRequest) {
  try {
    const body: SignupRequest = await request.json();
    const { email, password } = body;

    const tokens = await signup(email, password);

    return NextResponse.json(
      {
        message: 'User created successfully',
        ...tokens
      },
      { status: 201 }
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

    console.error('Signup error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      },
      { status: 500 }
    );
  }
}
