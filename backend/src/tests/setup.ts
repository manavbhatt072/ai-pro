import { jest } from '@jest/globals';

// Mock Prisma client
jest.mock('../services/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    session: {
      findUnique: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

// Mock JWT
jest.mock('jsonwebtoken', () => ({
  sign: jest.fn(() => 'mock-token'),
  verify: jest.fn((token: string) => {
    if (token === 'valid-token') {
      return { userId: '1', email: 'test@example.com' };
    }
    throw new Error('Invalid token');
  }),
}));

// Extend Express Request interface
declare global {
  interface Request {
    user?: {
      id: string;
      email: string;
    };
  }
}

export {};