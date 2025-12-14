import { POST as signupPOST } from '@/app/api/auth/signup/route';
import { POST as refreshPOST } from '@/app/api/auth/refresh/route';
import { authStore } from '@/lib/auth/store';
import { NextRequest } from 'next/server';

describe('POST /api/auth/refresh', () => {
  let refreshToken: string;

  beforeEach(async () => {
    authStore.reset();

    const signupRequest = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'Password123'
      })
    });

    const signupResponse = await signupPOST(signupRequest);
    const signupData = await signupResponse.json();
    refreshToken = signupData.refreshToken;
  });

  it('should refresh tokens with valid refresh token', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({
        refreshToken
      })
    });

    const response = await refreshPOST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.message).toBe('Token refreshed successfully');
    expect(data.accessToken).toBeDefined();
    expect(data.refreshToken).toBeDefined();
    expect(data.refreshToken).not.toBe(refreshToken);
  });

  it('should reject invalid refresh token', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({
        refreshToken: 'invalid-token'
      })
    });

    const response = await refreshPOST(request);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.error).toBe('Invalid refresh token');
    expect(data.code).toBe('INVALID_TOKEN');
  });

  it('should reject missing refresh token', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({})
    });

    const response = await refreshPOST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Refresh token is required');
    expect(data.code).toBe('MISSING_TOKEN');
  });

  it('should reject reused refresh token', async () => {
    const request1 = new NextRequest('http://localhost:3000/api/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken })
    });

    await refreshPOST(request1);

    const request2 = new NextRequest('http://localhost:3000/api/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken })
    });

    const response = await refreshPOST(request2);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.code).toBe('TOKEN_NOT_FOUND');
  });

  it('should reject expired refresh token', async () => {
    const expiredDate = new Date();
    expiredDate.setDate(expiredDate.getDate() - 1);
    
    const user = await authStore.findUserByEmail('test@example.com');
    if (user) {
      await authStore.storeRefreshToken(user.id, refreshToken, expiredDate);
    }

    const request = new NextRequest('http://localhost:3000/api/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken })
    });

    const response = await refreshPOST(request);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.code).toBe('TOKEN_EXPIRED');
  });
});
