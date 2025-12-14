import { Response } from 'express';
import { userService } from '../services/userService';
import { 
  UserProfileUpdateSchema, 
  UserPreferencesSchema, 
  AISettingsSchema, 
  PrivacyFlagsSchema 
} from '../types';
import { AuthenticatedRequest } from '../middleware/auth';

const createResponse = <T>(data: T, pagination?: Record<string, unknown>) => ({
  data,
  meta: {
    timestamp: new Date().toISOString(),
    version: '1.0',
    ...(pagination && { pagination }),
  },
});

const createErrorResponse = (code: string, message: string, details?: unknown) => ({
  error: {
    code,
    message,
    details,
  },
  meta: {
    timestamp: new Date().toISOString(),
  },
});

export class UserController {
  // GET /api/user/profile - Get authenticated user profile
  async getProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('UNAUTHORIZED', 'User not authenticated'));
        return;
      }

      const profile = await userService.getProfile(req.user.id);
      res.json(createResponse(profile));
    } catch (error) {
      console.error('Error fetching user profile:', error);
      res.status(500).json(createErrorResponse('INTERNAL_ERROR', 'Failed to fetch user profile'));
    }
  }

  // PUT /api/user/profile - Update authenticated user profile
  async updateProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('UNAUTHORIZED', 'User not authenticated'));
        return;
      }

      // Validate input data
      const validationResult = UserProfileUpdateSchema.safeParse(req.body);
      if (!validationResult.success) {
        res.status(400).json(
          createErrorResponse('VALIDATION_ERROR', 'Invalid input data', validationResult.error.errors)
        );
        return;
      }

      const updatedProfile = await userService.updateProfile(req.user.id, validationResult.data);
      res.json(createResponse(updatedProfile));
    } catch (error) {
      console.error('Error updating user profile:', error);
      res.status(500).json(createErrorResponse('INTERNAL_ERROR', 'Failed to update user profile'));
    }
  }

  // GET /api/user/preferences - Get user preferences
  async getPreferences(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('UNAUTHORIZED', 'User not authenticated'));
        return;
      }

      const profile = await userService.getProfile(req.user.id);
      const preferences = profile.preferences || {};
      
      res.json(createResponse(preferences));
    } catch (error) {
      console.error('Error fetching user preferences:', error);
      res.status(500).json(createErrorResponse('INTERNAL_ERROR', 'Failed to fetch user preferences'));
    }
  }

  // PUT /api/user/preferences - Update user preferences
  async updatePreferences(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('UNAUTHORIZED', 'User not authenticated'));
        return;
      }

      // Validate input data
      const validationResult = UserPreferencesSchema.safeParse(req.body);
      if (!validationResult.success) {
        res.status(400).json(
          createErrorResponse('VALIDATION_ERROR', 'Invalid preferences data', validationResult.error.errors)
        );
        return;
      }

      const updatedPreferences = await userService.updatePreferences(req.user.id, validationResult.data);
      res.json(createResponse(updatedPreferences));
    } catch (error) {
      console.error('Error updating user preferences:', error);
      res.status(500).json(createErrorResponse('INTERNAL_ERROR', 'Failed to update user preferences'));
    }
  }

  // GET /api/user/ai-settings - Get AI learning controls
  async getAISettings(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('UNAUTHORIZED', 'User not authenticated'));
        return;
      }

      const profile = await userService.getProfile(req.user.id);
      const aiSettings = profile.aiSettings || {};
      
      res.json(createResponse(aiSettings));
    } catch (error) {
      console.error('Error fetching AI settings:', error);
      res.status(500).json(createErrorResponse('INTERNAL_ERROR', 'Failed to fetch AI settings'));
    }
  }

  // PUT /api/user/ai-settings - Update AI learning controls
  async updateAISettings(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('UNAUTHORIZED', 'User not authenticated'));
        return;
      }

      // Validate input data
      const validationResult = AISettingsSchema.safeParse(req.body);
      if (!validationResult.success) {
        res.status(400).json(
          createErrorResponse('VALIDATION_ERROR', 'Invalid AI settings data', validationResult.error.errors)
        );
        return;
      }

      const updatedAISettings = await userService.updateAISettings(req.user.id, validationResult.data);
      res.json(createResponse(updatedAISettings));
    } catch (error) {
      console.error('Error updating AI settings:', error);
      res.status(500).json(createErrorResponse('INTERNAL_ERROR', 'Failed to update AI settings'));
    }
  }

  // GET /api/user/privacy - Get privacy flags
  async getPrivacyFlags(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('UNAUTHORIZED', 'User not authenticated'));
        return;
      }

      const profile = await userService.getProfile(req.user.id);
      const privacyFlags = profile.privacyFlags || {};
      
      res.json(createResponse(privacyFlags));
    } catch (error) {
      console.error('Error fetching privacy flags:', error);
      res.status(500).json(createErrorResponse('INTERNAL_ERROR', 'Failed to fetch privacy flags'));
    }
  }

  // PUT /api/user/privacy - Update privacy flags
  async updatePrivacyFlags(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('UNAUTHORIZED', 'User not authenticated'));
        return;
      }

      // Validate input data
      const validationResult = PrivacyFlagsSchema.safeParse(req.body);
      if (!validationResult.success) {
        res.status(400).json(
          createErrorResponse('VALIDATION_ERROR', 'Invalid privacy flags data', validationResult.error.errors)
        );
        return;
      }

      const updatedPrivacyFlags = await userService.updatePrivacyFlags(req.user.id, validationResult.data);
      res.json(createResponse(updatedPrivacyFlags));
    } catch (error) {
      console.error('Error updating privacy flags:', error);
      res.status(500).json(createErrorResponse('INTERNAL_ERROR', 'Failed to update privacy flags'));
    }
  }
}

export const userController = new UserController();