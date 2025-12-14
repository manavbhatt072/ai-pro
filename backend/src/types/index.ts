import { z } from 'zod';

// User Profile Types
export interface UserProfile {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  isActive: boolean;
  preferences?: UserPreferences;
  language: string;
  aiSettings?: AISettings;
  privacyFlags?: PrivacyFlags;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPreferences {
  theme?: 'light' | 'dark' | 'system';
  notifications?: NotificationSettings;
  dashboard?: DashboardSettings;
  [key: string]: unknown;
}

export interface NotificationSettings {
  email?: boolean;
  push?: boolean;
  inApp?: boolean;
  marketing?: boolean;
}

export interface DashboardSettings {
  layout?: 'grid' | 'list';
  widgets?: string[];
  defaultView?: string;
}

export interface AISettings {
  memoryEnabled?: boolean;
  learningMode?: 'basic' | 'advanced' | 'off';
  personalizationLevel?: 'low' | 'medium' | 'high';
  dataCollection?: boolean;
  aiInsights?: boolean;
  [key: string]: unknown;
}

export interface PrivacyFlags {
  profileVisibility?: 'public' | 'private' | 'friends';
  activityStatus?: boolean;
  dataSharing?: boolean;
  analytics?: boolean;
  marketing?: boolean;
  [key: string]: unknown;
}

// Validation Schemas
export const UserProfileUpdateSchema = z.object({
  firstName: z.string().min(1).max(50).optional(),
  lastName: z.string().min(1).max(50).optional(),
  avatar: z.string().url().optional().or(z.literal('')),
  preferences: z.record(z.any()).optional(),
  language: z.string().min(2).max(5).optional(),
  aiSettings: z.record(z.any()).optional(),
  privacyFlags: z.record(z.any()).optional(),
});

export const UserPreferencesSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).optional(),
  notifications: z.object({
    email: z.boolean().optional(),
    push: z.boolean().optional(),
    inApp: z.boolean().optional(),
    marketing: z.boolean().optional(),
  }).optional(),
  dashboard: z.object({
    layout: z.enum(['grid', 'list']).optional(),
    widgets: z.array(z.string()).optional(),
    defaultView: z.string().optional(),
  }).optional(),
});

export const AISettingsSchema = z.object({
  memoryEnabled: z.boolean().optional(),
  learningMode: z.enum(['basic', 'advanced', 'off']).optional(),
  personalizationLevel: z.enum(['low', 'medium', 'high']).optional(),
  dataCollection: z.boolean().optional(),
  aiInsights: z.boolean().optional(),
});

export const PrivacyFlagsSchema = z.object({
  profileVisibility: z.enum(['public', 'private', 'friends']).optional(),
  activityStatus: z.boolean().optional(),
  dataSharing: z.boolean().optional(),
  analytics: z.boolean().optional(),
  marketing: z.boolean().optional(),
});

// API Response Types
export interface ApiResponse<T = unknown> {
  data: T;
  meta?: {
    timestamp: string;
    version: string;
    pagination?: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    timestamp: string;
  };
}

// Service Types
export interface UserService {
  getProfile(userId: string): Promise<UserProfile>;
  updateProfile(userId: string, data: Partial<UserProfile>): Promise<UserProfile>;
  updatePreferences(userId: string, preferences: Partial<UserPreferences>): Promise<UserPreferences>;
  updateAISettings(userId: string, settings: Partial<AISettings>): Promise<AISettings>;
  updatePrivacyFlags(userId: string, flags: Partial<PrivacyFlags>): Promise<PrivacyFlags>;
}

// Auth Types
export interface AuthenticatedRequest {
  user?: {
    id: string;
    email: string;
  };
}

export interface JWTPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}