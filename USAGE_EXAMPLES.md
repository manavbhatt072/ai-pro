# Auth Module Usage Examples

This document provides practical examples of how to use the authentication module in your application.

## Client-Side Usage

### Signup Example

```typescript
async function signup(email: string, password: string) {
  try {
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error);
    }

    const data = await response.json();
    
    // Store tokens in localStorage or secure storage
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    
    return data;
  } catch (error) {
    console.error('Signup failed:', error);
    throw error;
  }
}
```

### Login Example

```typescript
async function login(email: string, password: string) {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error);
    }

    const data = await response.json();
    
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    
    return data;
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
}
```

### Token Refresh Example

```typescript
async function refreshAccessToken() {
  try {
    const refreshToken = localStorage.getItem('refreshToken');
    
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await fetch('/api/auth/refresh', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      // If refresh fails, clear tokens and redirect to login
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      window.location.href = '/login';
      throw new Error('Session expired');
    }

    const data = await response.json();
    
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    
    return data.accessToken;
  } catch (error) {
    console.error('Token refresh failed:', error);
    throw error;
  }
}
```

### Authenticated API Request Example

```typescript
async function fetchProtectedData() {
  try {
    let accessToken = localStorage.getItem('accessToken');
    
    const response = await fetch('/api/protected', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    if (response.status === 401) {
      // Token expired, try to refresh
      accessToken = await refreshAccessToken();
      
      // Retry the request with new token
      const retryResponse = await fetch('/api/protected', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      
      return await retryResponse.json();
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to fetch protected data:', error);
    throw error;
  }
}
```

### Logout Example

```typescript
function logout() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  window.location.href = '/login';
}
```

## Server-Side Usage (API Routes)

### Creating a Protected API Route

```typescript
// app/api/users/profile/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/middleware/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    
    // Fetch user profile using user.id
    const profile = await fetchUserProfile(user.id);
    
    return NextResponse.json({
      profile,
      user: {
        id: user.id,
        email: user.email
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 401 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();
    
    // Update user profile
    const updatedProfile = await updateUserProfile(user.id, body);
    
    return NextResponse.json({
      message: 'Profile updated successfully',
      profile: updatedProfile
    });
  } catch (error) {
    if (error.message.includes('Authorization')) {
      return NextResponse.json(
        { error: error.message },
        { status: 401 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    );
  }
}
```

### Creating an Optionally Protected API Route

```typescript
// app/api/posts/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { optionalAuth } from '@/lib/middleware/auth';

export async function GET(request: NextRequest) {
  const user = await optionalAuth(request);
  
  // Fetch posts, with different results for authenticated vs anonymous users
  const posts = user 
    ? await fetchPostsForUser(user.id)
    : await fetchPublicPosts();
  
  return NextResponse.json({
    posts,
    user: user ? { id: user.id, email: user.email } : null
  });
}
```

### Using Auth in Server Components

```typescript
// app/dashboard/page.tsx
import { cookies } from 'next/headers';
import { verifyAccessToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('accessToken')?.value;
  
  if (!token) {
    redirect('/login');
  }
  
  const user = verifyAccessToken(token);
  
  if (!user) {
    redirect('/login');
  }
  
  return (
    <div>
      <h1>Welcome, {user.email}</h1>
      {/* Dashboard content */}
    </div>
  );
}
```

## React Hooks Examples

### Custom Auth Hook

```typescript
// hooks/useAuth.ts
import { useState, useEffect } from 'react';
import { UserPayload } from '@/types/auth';

export function useAuth() {
  const [user, setUser] = useState<UserPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const accessToken = localStorage.getItem('accessToken');
      
      if (!accessToken) {
        setLoading(false);
        return;
      }

      const response = await fetch('/api/protected', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        // Try to refresh token
        await refreshAccessToken();
        await checkAuth();
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loginUser(email: string, password: string) {
    const data = await login(email, password);
    setUser({ id: data.user.id, email: data.user.email });
    return data;
  }

  function logoutUser() {
    logout();
    setUser(null);
  }

  return {
    user,
    loading,
    login: loginUser,
    logout: logoutUser,
    isAuthenticated: !!user,
  };
}
```

### Protected Route Component

```typescript
// components/ProtectedRoute.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
```

## Error Handling Examples

### Handling Auth Errors

```typescript
function handleAuthError(error: any) {
  switch (error.code) {
    case 'EMAIL_EXISTS':
      return 'This email is already registered. Please login instead.';
    
    case 'INVALID_CREDENTIALS':
      return 'Invalid email or password. Please try again.';
    
    case 'INVALID_PASSWORD':
      return 'Password must be at least 8 characters and contain uppercase, lowercase, and numbers.';
    
    case 'TOKEN_EXPIRED':
      // Automatically try to refresh
      return refreshAccessToken()
        .then(() => 'Session refreshed successfully')
        .catch(() => 'Your session has expired. Please login again.');
    
    case 'UNAUTHORIZED':
      return 'You must be logged in to access this resource.';
    
    default:
      return 'An unexpected error occurred. Please try again.';
  }
}
```

### Form Validation Example

```typescript
// components/SignupForm.tsx
'use client';

import { useState } from 'react';

export function SignupForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signup(email, password);
      window.location.href = '/dashboard';
    } catch (err: any) {
      const errorMessage = await handleAuthError(err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      
      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      
      {error && <div className="error">{error}</div>}
      
      <button type="submit" disabled={loading}>
        {loading ? 'Creating account...' : 'Sign up'}
      </button>
    </form>
  );
}
```

## Testing Examples

### Testing Protected Routes

```typescript
import { GET } from '@/app/api/users/profile/route';
import { POST as signupPOST } from '@/app/api/auth/signup/route';
import { NextRequest } from 'next/server';

describe('GET /api/users/profile', () => {
  let accessToken: string;

  beforeEach(async () => {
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

  it('should return user profile with valid token', async () => {
    const request = new NextRequest('http://localhost:3000/api/users/profile', {
      method: 'GET',
      headers: {
        authorization: `Bearer ${accessToken}`
      }
    });

    const response = await GET(request);
    expect(response.status).toBe(200);
  });

  it('should reject request without token', async () => {
    const request = new NextRequest('http://localhost:3000/api/users/profile', {
      method: 'GET'
    });

    const response = await GET(request);
    expect(response.status).toBe(401);
  });
});
```

## Security Best Practices

1. **Store tokens securely**
   - Use httpOnly cookies for tokens when possible
   - Avoid localStorage for sensitive tokens in production
   - Consider using secure, httpOnly cookies

2. **Always use HTTPS in production**
   - Tokens should only be transmitted over secure connections

3. **Implement token rotation**
   - The refresh endpoint automatically rotates tokens
   - Old refresh tokens are invalidated after use

4. **Set appropriate token expiration**
   - Short-lived access tokens (15 minutes recommended)
   - Longer refresh tokens (7 days recommended)

5. **Validate on every request**
   - Always verify tokens on protected routes
   - Don't trust client-side authentication state

6. **Handle token expiration gracefully**
   - Automatically refresh tokens when they expire
   - Provide clear feedback to users
   - Redirect to login when refresh fails

7. **Rate limiting**
   - Implement rate limiting on auth endpoints
   - Prevent brute force attacks

8. **Secure password requirements**
   - Enforce strong password policies
   - Use bcrypt for password hashing
   - Never log or expose passwords
