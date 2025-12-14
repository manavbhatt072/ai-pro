import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../services/prisma';
import { JWTPayload } from '../types';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Test bypass flag
let testAuthBypass = false;
let testUser: { id: string; email: string } | null = null;

export const setTestAuth = (enabled: boolean, user?: { id: string; email: string }) => {
  testAuthBypass = enabled;
  testUser = user || null;
};

export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  // Test bypass
  if (testAuthBypass && testUser) {
    req.user = testUser;
    return next();
  }

  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Access token required',
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
    
    // Verify session exists and is valid
    const session = await prisma.session.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date()) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid or expired token',
        },
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    req.user = {
      id: decoded.userId,
      email: decoded.email,
    };

    next();
  } catch {
    res.status(403).json({
      error: {
        code: 'FORBIDDEN',
        message: 'Invalid token',
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    });
  }
};

export const generateToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
};

export const createSession = async (userId: string): Promise<string> => {
  const token = generateToken({ userId, email: '' });
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  await prisma.session.create({
    data: {
      userId,
      token,
      expiresAt,
    },
  });

  return token;
};

export const deleteSession = async (token: string): Promise<void> => {
  await prisma.session.delete({
    where: { token },
  });
};