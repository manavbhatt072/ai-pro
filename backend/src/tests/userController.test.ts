import { Response } from 'express';
import { userController } from '../controllers/userController';
import { userService } from '../services/userService';
import { AuthenticatedRequest } from '../middleware/auth';

// Mock the userService
jest.mock('../services/userService');

describe('UserController', () => {
  let mockReq: Partial<AuthenticatedRequest>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    mockReq = {};
    mockRes = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };
    
    jest.clearAllMocks();
  });

  describe('getProfile', () => {
    it('should return user profile for authenticated user', async () => {
      const mockProfile = {
        id: '1',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        isActive: true,
        language: 'en',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (userService.getProfile as jest.Mock).mockResolvedValue(mockProfile);
      mockReq.user = { id: '1', email: 'test@example.com' };

      await userController.getProfile(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(userService.getProfile).toHaveBeenCalledWith('1');
      expect(mockRes.json).toHaveBeenCalledWith({
        data: mockProfile,
        meta: {
          timestamp: expect.any(String),
          version: '1.0',
        },
      });
    });

    it('should return 401 for unauthenticated user', async () => {
      await userController.getProfile(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: {
          code: 'UNAUTHORIZED',
          message: 'User not authenticated',
        },
        meta: {
          timestamp: expect.any(String),
        },
      });
    });

    it('should handle service errors', async () => {
      (userService.getProfile as jest.Mock).mockRejectedValue(new Error('Service error'));
      mockReq.user = { id: '1', email: 'test@example.com' };

      await userController.getProfile(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch user profile',
        },
        meta: {
          timestamp: expect.any(String),
        },
      });
    });
  });

  describe('updateProfile', () => {
    it('should update user profile with valid data', async () => {
      const updateData = {
        firstName: 'Jane',
        lastName: 'Smith',
      };

      const updatedProfile = {
        id: '1',
        email: 'test@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
        isActive: true,
        language: 'en',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (userService.updateProfile as jest.Mock).mockResolvedValue(updatedProfile);
      mockReq.user = { id: '1', email: 'test@example.com' };
      mockReq.body = updateData;

      await userController.updateProfile(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(userService.updateProfile).toHaveBeenCalledWith('1', updateData);
      expect(mockRes.json).toHaveBeenCalledWith({
        data: updatedProfile,
        meta: {
          timestamp: expect.any(String),
          version: '1.0',
        },
      });
    });

    it('should return 401 for unauthenticated user', async () => {
      const updateData = { firstName: 'Jane' };
      mockReq.body = updateData;

      await userController.updateProfile(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(401);
    });

    it('should return 400 for invalid input data', async () => {
      const invalidData = { firstName: '' }; // Empty string should fail validation
      mockReq.user = { id: '1', email: 'test@example.com' };
      mockReq.body = invalidData;

      await userController.updateProfile(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid input data',
          },
          meta: {
            timestamp: expect.any(String),
          },
        })
      );
    });
  });

  describe('getPreferences', () => {
    it('should return user preferences', async () => {
      const mockProfile = {
        id: '1',
        email: 'test@example.com',
        preferences: {
          theme: 'dark',
          notifications: {
            email: true,
            push: false,
          },
        },
      };

      (userService.getProfile as jest.Mock).mockResolvedValue(mockProfile);
      mockReq.user = { id: '1', email: 'test@example.com' };

      await userController.getPreferences(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({
        data: mockProfile.preferences,
        meta: {
          timestamp: expect.any(String),
          version: '1.0',
        },
      });
    });

    it('should return empty object when no preferences exist', async () => {
      const mockProfile = {
        id: '1',
        email: 'test@example.com',
        preferences: undefined,
      };

      (userService.getProfile as jest.Mock).mockResolvedValue(mockProfile);
      mockReq.user = { id: '1', email: 'test@example.com' };

      await userController.getPreferences(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({
        data: {},
        meta: {
          timestamp: expect.any(String),
          version: '1.0',
        },
      });
    });
  });

  describe('updatePreferences', () => {
    it('should update user preferences with valid data', async () => {
      const preferencesData = {
        theme: 'light',
        notifications: {
          email: false,
          push: true,
        },
      };

      const updatedPreferences = {
        theme: 'light',
        notifications: {
          email: false,
          push: true,
        },
      };

      (userService.updatePreferences as jest.Mock).mockResolvedValue(updatedPreferences);
      mockReq.user = { id: '1', email: 'test@example.com' };
      mockReq.body = preferencesData;

      await userController.updatePreferences(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(userService.updatePreferences).toHaveBeenCalledWith('1', preferencesData);
      expect(mockRes.json).toHaveBeenCalledWith({
        data: updatedPreferences,
        meta: {
          timestamp: expect.any(String),
          version: '1.0',
        },
      });
    });
  });

  describe('getAISettings', () => {
    it('should return AI settings', async () => {
      const mockProfile = {
        id: '1',
        email: 'test@example.com',
        aiSettings: {
          memoryEnabled: true,
          learningMode: 'advanced',
        },
      };

      (userService.getProfile as jest.Mock).mockResolvedValue(mockProfile);
      mockReq.user = { id: '1', email: 'test@example.com' };

      await userController.getAISettings(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({
        data: mockProfile.aiSettings,
        meta: {
          timestamp: expect.any(String),
          version: '1.0',
        },
      });
    });
  });

  describe('updateAISettings', () => {
    it('should update AI settings with valid data', async () => {
      const aiSettingsData = {
        memoryEnabled: false,
        learningMode: 'basic',
      };

      const updatedAISettings = {
        memoryEnabled: false,
        learningMode: 'basic',
      };

      (userService.updateAISettings as jest.Mock).mockResolvedValue(updatedAISettings);
      mockReq.user = { id: '1', email: 'test@example.com' };
      mockReq.body = aiSettingsData;

      await userController.updateAISettings(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(userService.updateAISettings).toHaveBeenCalledWith('1', aiSettingsData);
      expect(mockRes.json).toHaveBeenCalledWith({
        data: updatedAISettings,
        meta: {
          timestamp: expect.any(String),
          version: '1.0',
        },
      });
    });
  });

  describe('getPrivacyFlags', () => {
    it('should return privacy flags', async () => {
      const mockProfile = {
        id: '1',
        email: 'test@example.com',
        privacyFlags: {
          profileVisibility: 'private',
          dataSharing: false,
        },
      };

      (userService.getProfile as jest.Mock).mockResolvedValue(mockProfile);
      mockReq.user = { id: '1', email: 'test@example.com' };

      await userController.getPrivacyFlags(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({
        data: mockProfile.privacyFlags,
        meta: {
          timestamp: expect.any(String),
          version: '1.0',
        },
      });
    });
  });

  describe('updatePrivacyFlags', () => {
    it('should update privacy flags with valid data', async () => {
      const privacyFlagsData = {
        profileVisibility: 'public',
        dataSharing: true,
      };

      const updatedPrivacyFlags = {
        profileVisibility: 'public',
        dataSharing: true,
      };

      (userService.updatePrivacyFlags as jest.Mock).mockResolvedValue(updatedPrivacyFlags);
      mockReq.user = { id: '1', email: 'test@example.com' };
      mockReq.body = privacyFlagsData;

      await userController.updatePrivacyFlags(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(userService.updatePrivacyFlags).toHaveBeenCalledWith('1', privacyFlagsData);
      expect(mockRes.json).toHaveBeenCalledWith({
        data: updatedPrivacyFlags,
        meta: {
          timestamp: expect.any(String),
          version: '1.0',
        },
      });
    });
  });
});