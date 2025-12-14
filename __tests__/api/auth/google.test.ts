import { POST } from '@/app/api/auth/google/route';
import { NextRequest } from 'next/server';

describe('POST /api/auth/google', () => {
  it('should return 501 Not Implemented', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({
        code: '4/0AY0e-g7...',
        redirectUri: 'http://localhost:3000/auth/callback/google'
      })
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(501);
    expect(data.error).toBe('Google OAuth authentication is not yet implemented');
    expect(data.code).toBe('NOT_IMPLEMENTED');
  });

  it('should include documentation in response', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({
        code: 'test-code',
        redirectUri: 'http://localhost:3000/callback'
      })
    });

    const response = await POST(request);
    const data = await response.json();

    expect(data.documentation).toBeDefined();
    expect(data.documentation.expectedPayload).toBeDefined();
    expect(Array.isArray(data.documentation.implementationSteps)).toBe(true);
    expect(data.documentation.implementationSteps.length).toBeGreaterThan(0);
  });

  it('should handle invalid request body', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/google', {
      method: 'POST',
      body: 'invalid-json'
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Invalid request body');
    expect(data.code).toBe('INVALID_PAYLOAD');
  });
});
