import { authStore } from './store';
import { hashPassword, comparePassword, validatePassword } from './password';
import { generateTokens, verifyRefreshToken } from './jwt';
import { AuthTokens } from '@/types/auth';

export class AuthError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400,
    public code?: string
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

export async function signup(email: string, password: string): Promise<AuthTokens> {
  if (!email || !password) {
    throw new AuthError('Email and password are required', 400, 'MISSING_FIELDS');
  }

  if (!isValidEmail(email)) {
    throw new AuthError('Invalid email format', 400, 'INVALID_EMAIL');
  }

  const passwordValidation = validatePassword(password);
  if (!passwordValidation.valid) {
    throw new AuthError(
      passwordValidation.errors.join(', '),
      400,
      'INVALID_PASSWORD'
    );
  }

  const emailExists = await authStore.emailExists(email);
  if (emailExists) {
    throw new AuthError('Email already exists', 409, 'EMAIL_EXISTS');
  }

  const hashedPassword = await hashPassword(password);
  const user = await authStore.createUser(email, hashedPassword);

  const tokens = generateTokens({
    id: user.id,
    email: user.email
  });

  const refreshTokenExpiry = new Date();
  refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 7);
  await authStore.storeRefreshToken(user.id, tokens.refreshToken, refreshTokenExpiry);

  return tokens;
}

export async function login(email: string, password: string): Promise<AuthTokens> {
  if (!email || !password) {
    throw new AuthError('Email and password are required', 400, 'MISSING_FIELDS');
  }

  const user = await authStore.findUserByEmail(email);
  if (!user) {
    throw new AuthError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  const isPasswordValid = await comparePassword(password, user.password);
  if (!isPasswordValid) {
    throw new AuthError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  const tokens = generateTokens({
    id: user.id,
    email: user.email
  });

  const refreshTokenExpiry = new Date();
  refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 7);
  await authStore.storeRefreshToken(user.id, tokens.refreshToken, refreshTokenExpiry);

  return tokens;
}

export async function refresh(refreshToken: string): Promise<AuthTokens> {
  if (!refreshToken) {
    throw new AuthError('Refresh token is required', 400, 'MISSING_TOKEN');
  }

  const userPayload = verifyRefreshToken(refreshToken);
  if (!userPayload) {
    throw new AuthError('Invalid refresh token', 401, 'INVALID_TOKEN');
  }

  const storedToken = await authStore.findRefreshToken(refreshToken);
  if (!storedToken) {
    throw new AuthError('Refresh token not found', 401, 'TOKEN_NOT_FOUND');
  }

  if (storedToken.expiresAt < new Date()) {
    await authStore.revokeRefreshToken(refreshToken);
    throw new AuthError('Refresh token expired', 401, 'TOKEN_EXPIRED');
  }

  const user = await authStore.findUserById(userPayload.id);
  if (!user) {
    throw new AuthError('User not found', 404, 'USER_NOT_FOUND');
  }

  await authStore.revokeRefreshToken(refreshToken);

  const tokens = generateTokens({
    id: user.id,
    email: user.email
  });

  const refreshTokenExpiry = new Date();
  refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 7);
  await authStore.storeRefreshToken(user.id, tokens.refreshToken, refreshTokenExpiry);

  return tokens;
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
