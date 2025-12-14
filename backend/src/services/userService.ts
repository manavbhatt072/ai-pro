import { prisma } from './prisma';
import { 
  UserProfile, 
  UserPreferences, 
  AISettings, 
  PrivacyFlags,
  UserService 
} from '../types';

export class UserServiceImpl implements UserService {
  async getProfile(userId: string): Promise<UserProfile> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      avatar: user.avatar,
      isActive: user.isActive,
      preferences: user.preferences as UserPreferences | undefined,
      language: user.language,
      aiSettings: user.aiSettings as AISettings | undefined,
      privacyFlags: user.privacyFlags as PrivacyFlags | undefined,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async updateProfile(userId: string, data: Partial<UserProfile>): Promise<UserProfile> {
    // Extract only allowed fields for profile update
    const allowedFields = {
      firstName: data.firstName,
      lastName: data.lastName,
      avatar: data.avatar,
      language: data.language,
    };

    // Remove undefined values
    const updateData = Object.fromEntries(
      Object.entries(allowedFields).filter(([, value]) => value !== undefined)
    );

    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      avatar: user.avatar,
      isActive: user.isActive,
      preferences: user.preferences as UserPreferences | undefined,
      language: user.language,
      aiSettings: user.aiSettings as AISettings | undefined,
      privacyFlags: user.privacyFlags as PrivacyFlags | undefined,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async updatePreferences(userId: string, preferences: Partial<UserPreferences>): Promise<UserPreferences> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Merge existing preferences with new ones
    const currentPreferences = (user.preferences as UserPreferences) || {};
    const updatedPreferences = { ...currentPreferences, ...preferences };

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        preferences: updatedPreferences,
      },
    });

    return updatedUser.preferences as UserPreferences;
  }

  async updateAISettings(userId: string, settings: Partial<AISettings>): Promise<AISettings> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Merge existing AI settings with new ones
    const currentSettings = (user.aiSettings as AISettings) || {};
    const updatedSettings = { ...currentSettings, ...settings };

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        aiSettings: updatedSettings,
      },
    });

    return updatedUser.aiSettings as AISettings;
  }

  async updatePrivacyFlags(userId: string, flags: Partial<PrivacyFlags>): Promise<PrivacyFlags> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Merge existing privacy flags with new ones
    const currentFlags = (user.privacyFlags as PrivacyFlags) || {};
    const updatedFlags = { ...currentFlags, ...flags };

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        privacyFlags: updatedFlags,
      },
    });

    return updatedUser.privacyFlags as PrivacyFlags;
  }
}

export const userService = new UserServiceImpl();