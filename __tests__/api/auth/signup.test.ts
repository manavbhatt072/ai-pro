import { POST } from '@/app/api/auth/signup/route';
import { authStore } from '@/lib/auth/store';
import { NextRequest } from 'next/server';

describe('POST /api/auth/signup', () => {
  beforeEach(() => {
    authStore.reset();
  });

  it('should create a new user with valid credentials', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'Password123'
      })
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.message).toBe('User created successfully');
    expect(data.accessToken).toBeDefined();
    expect(data.refreshToken).toBeDefined();
  });

  it('should reject duplicate email', async () => {
    const email = 'duplicate@example.com';
    const password = 'Password123';

    const request1 = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    await POST(request1);

    const request2 = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    const response = await POST(request2);
    const data = await response.json();

    expect(response.status).toBe(409);
    expect(data.error).toBe('Email already exists');
    expect(data.code).toBe('EMAIL_EXISTS');
  });

  it('should reject invalid email format', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: 'invalid-email',
        password: 'Password123'
      })
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Invalid email format');
    expect(data.code).toBe('INVALID_EMAIL');
  });

  it('should reject weak password', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'weak'
      })
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.code).toBe('INVALID_PASSWORD');
    expect(data.error).toContain('at least 8 characters');
  });

  it('should reject missing email', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        password: 'Password123'
      })
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Email and password are required');
    expect(data.code).toBe('MISSING_FIELDS');
  });

  it('should reject missing password', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com'
      })
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Email and password are required');
    expect(data.code).toBe('MISSING_FIELDS');
  });

  it('should handle case-insensitive email matching', async () => {
    const request1 = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: 'Test@Example.com',
        password: 'Password123'
      })
    });

    await POST(request1);

    const request2 = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'Password123'
      })
    });

    const response = await POST(request2);
    const data = await response.json();

    expect(response.status).toBe(409);
    expect(data.code).toBe('EMAIL_EXISTS');
  });
});
