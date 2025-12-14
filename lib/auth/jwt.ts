import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import { UserPayload } from '@/types/auth';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key-change-in-production';
const ACCESS_TOKEN_EXPIRY = process.env.ACCESS_TOKEN_EXPIRY || '15m';
const REFRESH_TOKEN_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY || '7d';

export function generateAccessToken(user: UserPayload): string {
  return jwt.sign(
    { 
      id: user.id, 
      email: user.email,
      jti: randomUUID()
    },
    JWT_SECRET,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    { expiresIn: ACCESS_TOKEN_EXPIRY } as any
  );
}

export function generateRefreshToken(user: UserPayload): string {
  return jwt.sign(
    { 
      id: user.id, 
      email: user.email,
      type: 'refresh',
      jti: randomUUID()
    },
    JWT_REFRESH_SECRET,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    { expiresIn: REFRESH_TOKEN_EXPIRY } as any
  );
}

export function verifyAccessToken(token: string): UserPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as UserPayload & { type?: string };
    if (decoded.type === 'refresh') {
      return null;
    }
    return {
      id: decoded.id,
      email: decoded.email
    };
  } catch {
    return null;
  }
}

export function verifyRefreshToken(token: string): UserPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_REFRESH_SECRET) as UserPayload & { type?: string };
    if (decoded.type !== 'refresh') {
      return null;
    }
    return {
      id: decoded.id,
      email: decoded.email
    };
  } catch {
    return null;
  }
}

export function generateTokens(user: UserPayload) {
  return {
    accessToken: generateAccessToken(user),
    refreshToken: generateRefreshToken(user)
  };
}
