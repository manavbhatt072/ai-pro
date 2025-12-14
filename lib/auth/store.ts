import { User, RefreshToken } from '@/types/auth';
import { randomUUID } from 'crypto';

class AuthStore {
  private users: Map<string, User> = new Map();
  private usersByEmail: Map<string, User> = new Map();
  private refreshTokens: Map<string, RefreshToken> = new Map();

  async createUser(email: string, hashedPassword: string): Promise<User> {
    const now = new Date();
    const user: User = {
      id: randomUUID(),
      email,
      password: hashedPassword,
      createdAt: now,
      updatedAt: now
    };

    this.users.set(user.id, user);
    this.usersByEmail.set(email.toLowerCase(), user);
    return user;
  }

  async findUserByEmail(email: string): Promise<User | null> {
    return this.usersByEmail.get(email.toLowerCase()) || null;
  }

  async findUserById(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }

  async emailExists(email: string): Promise<boolean> {
    return this.usersByEmail.has(email.toLowerCase());
  }

  async storeRefreshToken(userId: string, token: string, expiresAt: Date): Promise<RefreshToken> {
    const refreshToken: RefreshToken = {
      id: randomUUID(),
      userId,
      token,
      expiresAt,
      createdAt: new Date()
    };

    this.refreshTokens.set(token, refreshToken);
    return refreshToken;
  }

  async findRefreshToken(token: string): Promise<RefreshToken | null> {
    return this.refreshTokens.get(token) || null;
  }

  async revokeRefreshToken(token: string): Promise<boolean> {
    return this.refreshTokens.delete(token);
  }

  async revokeAllUserRefreshTokens(userId: string): Promise<void> {
    for (const [token, refreshToken] of this.refreshTokens.entries()) {
      if (refreshToken.userId === userId) {
        this.refreshTokens.delete(token);
      }
    }
  }

  async cleanExpiredRefreshTokens(): Promise<void> {
    const now = new Date();
    for (const [token, refreshToken] of this.refreshTokens.entries()) {
      if (refreshToken.expiresAt < now) {
        this.refreshTokens.delete(token);
      }
    }
  }

  reset(): void {
    this.users.clear();
    this.usersByEmail.clear();
    this.refreshTokens.clear();
  }
}

export const authStore = new AuthStore();
