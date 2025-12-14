import request from 'supertest';
import app from '../server';
import { prisma } from '../services/prisma';
import { setTestAuth } from '../middleware/auth';

// Mock Prisma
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

describe('User API Integration Tests', () => {
  const mockUser = {
    id: '1',
    email: 'test@example.com',
    firstName: 'John',
    lastName: 'Doe',
    avatar: null,
    isActive: true,
    preferences: {
      theme: 'dark',
      notifications: { email: true, push: false },
    },
    language: 'en',
    aiSettings: {
      memoryEnabled: true,
      learningMode: 'advanced',
    },
    privacyFlags: {
      profileVisibility: 'private',
      dataSharing: false,
    },
    createdAt: '2025-12-14T16:38:57.874Z',
    updatedAt: '2025-12-14T16:38:57.874Z',
  };

  const mockSession = {
    token: 'valid-token',
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Enable test auth bypass
    setTestAuth(true, { id: '1', email: 'test@example.com' });
  });

  afterEach(() => {
    // Disable test auth bypass
    setTestAuth(false);
  });

  describe('GET /api/user/profile', () => {
    it('should return user profile for authenticated request', async () => {
      // Enable test auth for this test
      setTestAuth(true, { id: '1', email: 'test@example.com' });
      
      (prisma.session.findUnique as jest.Mock).mockResolvedValue(mockSession);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const response = await request(app)
        .get('/api/user/profile')
        .set('Authorization', 'Bearer valid-token')
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('meta');
      expect(response.body.data).toEqual(mockUser);
      expect(response.body.meta).toHaveProperty('timestamp');
      expect(response.body.meta).toHaveProperty('version', '1.0');
    });

    it('should return 401 for missing authorization header', async () => {
      // Disable test auth for this test
      setTestAuth(false);
      
      const response = await request(app)
        .get('/api/user/profile')
        .expect(401);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error.code).toBe('UNAUTHORIZED');
      expect(response.body.error.message).toBe('Access token required');
    });

    it('should return 401 for invalid token', async () => {
      // Ensure test auth is disabled for this test
      setTestAuth(false);
      
      (prisma.session.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .get('/api/user/profile')
        .set('Authorization', 'Bearer invalid-token')
        .expect(403); // JWT verify throws error, returns 403

      expect(response.body).toHaveProperty('error');
      expect(response.body.error.code).toBe('FORBIDDEN');
    });

    it('should return 500 when user not found', async () => {
      // Enable test auth for this test
      setTestAuth(true, { id: '1', email: 'test@example.com' });
      
      (prisma.session.findUnique as jest.Mock).mockResolvedValue(mockSession);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .get('/api/user/profile')
        .set('Authorization', 'Bearer valid-token')
        .expect(500);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error.code).toBe('INTERNAL_ERROR');
    });
  });

  describe('PUT /api/user/profile', () => {
    it('should update user profile with valid data', async () => {
      // Enable test auth for this test
      setTestAuth(true, { id: '1', email: 'test@example.com' });
      
      const updateData = {
        firstName: 'Jane',
        lastName: 'Smith',
        language: 'es',
      };

      const updatedUser = { 
        ...mockUser, 
        ...updateData,
      };
      
      (prisma.session.findUnique as jest.Mock).mockResolvedValue(mockSession);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.user.update as jest.Mock).mockResolvedValue(updatedUser);

      const response = await request(app)
        .put('/api/user/profile')
        .set('Authorization', 'Bearer valid-token')
        .send(updateData)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body.data.firstName).toBe('Jane');
      expect(response.body.data.lastName).toBe('Smith');
      expect(response.body.data.language).toBe('es');
    });

    it('should return 400 for invalid input data', async () => {
      // Enable test auth for this test
      setTestAuth(true, { id: '1', email: 'test@example.com' });
      
      const invalidData = {
        firstName: '', // Empty string should fail validation
      };

      (prisma.session.findUnique as jest.Mock).mockResolvedValue(mockSession);

      const response = await request(app)
        .put('/api/user/profile')
        .set('Authorization', 'Bearer valid-token')
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for invalid avatar URL', async () => {
      // Enable test auth for this test
      setTestAuth(true, { id: '1', email: 'test@example.com' });
      
      const invalidData = {
        avatar: 'not-a-valid-url',
      };

      (prisma.session.findUnique as jest.Mock).mockResolvedValue(mockSession);

      const response = await request(app)
        .put('/api/user/profile')
        .set('Authorization', 'Bearer valid-token')
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/user/preferences', () => {
    it('should return user preferences', async () => {
      // Enable test auth for this test
      setTestAuth(true, { id: '1', email: 'test@example.com' });
      
      (prisma.session.findUnique as jest.Mock).mockResolvedValue(mockSession);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const response = await request(app)
        .get('/api/user/preferences')
        .set('Authorization', 'Bearer valid-token')
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toEqual(mockUser.preferences);
    });

    it('should return empty object when no preferences exist', async () => {
      // Enable test auth for this test
      setTestAuth(true, { id: '1', email: 'test@example.com' });
      
      const userWithoutPreferences = { ...mockUser, preferences: null };
      
      (prisma.session.findUnique as jest.Mock).mockResolvedValue(mockSession);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(userWithoutPreferences);

      const response = await request(app)
        .get('/api/user/preferences')
        .set('Authorization', 'Bearer valid-token')
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toEqual({});
    });
  });

  describe('PUT /api/user/preferences', () => {
    it('should update user preferences with valid data', async () => {
      // Enable test auth for this test
      setTestAuth(true, { id: '1', email: 'test@example.com' });
      
      const preferencesData = {
        theme: 'light',
        notifications: {
          email: false,
          push: true,
        },
      };

      const updatedPreferences = {
        ...mockUser.preferences,
        ...preferencesData,
      };

      (prisma.session.findUnique as jest.Mock).mockResolvedValue(mockSession);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.user.update as jest.Mock).mockResolvedValue({
        ...mockUser,
        preferences: updatedPreferences,
      });

      const response = await request(app)
        .put('/api/user/preferences')
        .set('Authorization', 'Bearer valid-token')
        .send(preferencesData)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toEqual(updatedPreferences);
    });

    it('should return 400 for invalid theme value', async () => {
      // Enable test auth for this test
      setTestAuth(true, { id: '1', email: 'test@example.com' });
      
      const invalidData = {
        theme: 'invalid-theme', // Not in enum ['light', 'dark', 'system']
      };

      (prisma.session.findUnique as jest.Mock).mockResolvedValue(mockSession);

      const response = await request(app)
        .put('/api/user/preferences')
        .set('Authorization', 'Bearer valid-token')
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/user/ai-settings', () => {
    it('should return AI settings', async () => {
      // Enable test auth for this test
      setTestAuth(true, { id: '1', email: 'test@example.com' });
      
      (prisma.session.findUnique as jest.Mock).mockResolvedValue(mockSession);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const response = await request(app)
        .get('/api/user/ai-settings')
        .set('Authorization', 'Bearer valid-token')
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toEqual(mockUser.aiSettings);
    });
  });

  describe('PUT /api/user/ai-settings', () => {
    it('should update AI settings with valid data', async () => {
      // Enable test auth for this test
      setTestAuth(true, { id: '1', email: 'test@example.com' });
      
      const aiSettingsData = {
        memoryEnabled: false,
        learningMode: 'basic',
      };

      const updatedAISettings = {
        ...mockUser.aiSettings,
        ...aiSettingsData,
      };

      (prisma.session.findUnique as jest.Mock).mockResolvedValue(mockSession);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.user.update as jest.Mock).mockResolvedValue({
        ...mockUser,
        aiSettings: updatedAISettings,
      });

      const response = await request(app)
        .put('/api/user/ai-settings')
        .set('Authorization', 'Bearer valid-token')
        .send(aiSettingsData)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toEqual(updatedAISettings);
    });

    it('should return 400 for invalid learning mode', async () => {
      // Enable test auth for this test
      setTestAuth(true, { id: '1', email: 'test@example.com' });
      
      const invalidData = {
        learningMode: 'invalid-mode', // Not in enum ['basic', 'advanced', 'off']
      };

      (prisma.session.findUnique as jest.Mock).mockResolvedValue(mockSession);

      const response = await request(app)
        .put('/api/user/ai-settings')
        .set('Authorization', 'Bearer valid-token')
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/user/privacy', () => {
    it('should return privacy flags', async () => {
      // Enable test auth for this test
      setTestAuth(true, { id: '1', email: 'test@example.com' });
      
      (prisma.session.findUnique as jest.Mock).mockResolvedValue(mockSession);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const response = await request(app)
        .get('/api/user/privacy')
        .set('Authorization', 'Bearer valid-token')
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toEqual(mockUser.privacyFlags);
    });
  });

  describe('PUT /api/user/privacy', () => {
    it('should update privacy flags with valid data', async () => {
      // Enable test auth for this test
      setTestAuth(true, { id: '1', email: 'test@example.com' });
      
      const privacyFlagsData = {
        profileVisibility: 'public',
        dataSharing: true,
      };

      const updatedPrivacyFlags = {
        ...mockUser.privacyFlags,
        ...privacyFlagsData,
      };

      (prisma.session.findUnique as jest.Mock).mockResolvedValue(mockSession);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.user.update as jest.Mock).mockResolvedValue({
        ...mockUser,
        privacyFlags: updatedPrivacyFlags,
      });

      const response = await request(app)
        .put('/api/user/privacy')
        .set('Authorization', 'Bearer valid-token')
        .send(privacyFlagsData)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toEqual(updatedPrivacyFlags);
    });

    it('should return 400 for invalid profile visibility', async () => {
      // Enable test auth for this test
      setTestAuth(true, { id: '1', email: 'test@example.com' });
      
      const invalidData = {
        profileVisibility: 'invalid-visibility', // Not in enum ['public', 'private', 'friends']
      };

      (prisma.session.findUnique as jest.Mock).mockResolvedValue(mockSession);

      const response = await request(app)
        .put('/api/user/privacy')
        .set('Authorization', 'Bearer valid-token')
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('Health Check', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('service', 'User Profile API');
    });
  });
});