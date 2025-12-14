import { POST as signupPOST } from '@/app/api/auth/signup/route';
import { GET as protectedGET } from '@/app/api/protected/route';
import { authStore } from '@/lib/auth/store';
import { NextRequest } from 'next/server';

describe('GET /api/protected', () => {
  let accessToken: string;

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
    accessToken = signupData.accessToken;
  });

  it('should access protected route with valid token', async () => {
    const request = new NextRequest('http://localhost:3000/api/protected', {
      method: 'GET',
      headers: {
        authorization: `Bearer ${accessToken}`
      }
    });

    const response = await protectedGET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.message).toBe('Access granted to protected resource');
    expect(data.user).toBeDefined();
    expect(data.user.email).toBe('test@example.com');
  });

  it('should reject request without authorization header', async () => {
    const request = new NextRequest('http://localhost:3000/api/protected', {
      method: 'GET'
    });

    const response = await protectedGET(request);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.error).toBe('Authorization header is required');
    expect(data.code).toBe('UNAUTHORIZED');
  });

  it('should reject invalid token format', async () => {
    const request = new NextRequest('http://localhost:3000/api/protected', {
      method: 'GET',
      headers: {
        authorization: 'InvalidFormat'
      }
    });

    const response = await protectedGET(request);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.error).toContain('Invalid authorization header format');
  });

  it('should reject invalid token', async () => {
    const request = new NextRequest('http://localhost:3000/api/protected', {
      method: 'GET',
      headers: {
        authorization: 'Bearer invalid-token'
      }
    });

    const response = await protectedGET(request);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.error).toBe('Invalid or expired token');
  });

  it('should reject refresh token as access token', async () => {
    const signupRequest = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test2@example.com',
        password: 'Password123'
      })
    });

    const signupResponse = await signupPOST(signupRequest);
    const signupData = await signupResponse.json();
    const refreshToken = signupData.refreshToken;

    const request = new NextRequest('http://localhost:3000/api/protected', {
      method: 'GET',
      headers: {
        authorization: `Bearer ${refreshToken}`
      }
    });

    const response = await protectedGET(request);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.error).toBe('Invalid or expired token');
  });
});
