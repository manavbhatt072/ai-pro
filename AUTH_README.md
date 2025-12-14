# JWT Authentication Module

This module provides a complete JWT-based authentication system for the Next.js application.

## Features

- User signup with email and password
- User login with JWT token issuance
- JWT token refresh mechanism
- Password hashing with bcrypt
- Protected route middleware
- Token rotation for enhanced security
- Google OAuth placeholder endpoint (returns 501)
- Comprehensive integration tests

## API Endpoints

### POST /api/auth/signup

Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123"
}
```

**Success Response (201):**
```json
{
  "message": "User created successfully",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `400 BAD_REQUEST` - Invalid email format or weak password
- `409 CONFLICT` - Email already exists

**Password Requirements:**
- At least 8 characters long
- Contains at least one uppercase letter
- Contains at least one lowercase letter
- Contains at least one number

### POST /api/auth/login

Authenticate an existing user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123"
}
```

**Success Response (200):**
```json
{
  "message": "Login successful",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `400 BAD_REQUEST` - Missing email or password
- `401 UNAUTHORIZED` - Invalid credentials

### POST /api/auth/refresh

Refresh an expired access token using a refresh token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Success Response (200):**
```json
{
  "message": "Token refreshed successfully",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `400 BAD_REQUEST` - Missing refresh token
- `401 UNAUTHORIZED` - Invalid or expired refresh token

**Note:** The refresh token is rotated on each refresh for enhanced security. The old token is automatically revoked.

### POST /api/auth/google

Google OAuth placeholder endpoint (returns 501 Not Implemented).

**Expected Request Body:**
```json
{
  "code": "4/0AY0e-g7...",
  "redirectUri": "http://localhost:3000/auth/callback/google"
}
```

**Response (501):**
```json
{
  "error": "Google OAuth authentication is not yet implemented",
  "code": "NOT_IMPLEMENTED",
  "documentation": {
    "description": "This endpoint will handle Google OAuth authentication",
    "expectedPayload": {
      "code": "Authorization code from Google OAuth flow",
      "redirectUri": "The redirect URI registered with Google OAuth"
    },
    "implementationSteps": [
      "Validate authorization code",
      "Exchange code for Google tokens",
      "Retrieve user profile from Google",
      "Create or update user account",
      "Generate application JWT tokens",
      "Return tokens and user information"
    ]
  }
}
```

### GET /api/protected (Example Protected Route)

Example endpoint demonstrating protected route middleware.

**Request Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Success Response (200):**
```json
{
  "message": "Access granted to protected resource",
  "user": {
    "id": "uuid",
    "email": "user@example.com"
  }
}
```

**Error Responses:**
- `401 UNAUTHORIZED` - Missing or invalid authorization header

## Middleware Usage

### Require Authentication

Use `requireAuth` to protect routes that require authentication:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/middleware/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    
    return NextResponse.json({
      message: 'Protected data',
      user
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 401 }
    );
  }
}
```

### Optional Authentication

Use `optionalAuth` for routes that can work with or without authentication:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { optionalAuth } from '@/lib/middleware/auth';

export async function GET(request: NextRequest) {
  const user = await optionalAuth(request);
  
  return NextResponse.json({
    message: user ? `Hello ${user.email}` : 'Hello guest'
  });
}
```

## Environment Variables

Create a `.env` file with the following variables:

```env
JWT_SECRET=your-secret-key-change-in-production
JWT_REFRESH_SECRET=your-refresh-secret-key-change-in-production
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
```

**Important:** Change these secrets in production. Use strong, random values.

## Security Features

### Password Hashing
- Passwords are hashed using bcrypt with a salt round of 10
- Plain text passwords are never stored

### Token Security
- Access tokens have a short expiration (default: 15 minutes)
- Refresh tokens have a longer expiration (default: 7 days)
- Separate secrets for access and refresh tokens
- Refresh token rotation prevents token reuse

### Token Storage
- Refresh tokens are stored in memory with their expiration dates
- Used tokens are immediately revoked from the store
- Expired tokens can be cleaned up with the `cleanExpiredRefreshTokens` method

### Edge Cases Handled
- Duplicate email registration (returns 409 Conflict)
- Invalid credentials (generic error message to prevent user enumeration)
- Case-insensitive email matching
- Password strength validation
- Token expiration and rotation
- Invalid token format detection
- Refresh token reuse prevention

## Data Storage

Currently using an in-memory store (`lib/auth/store.ts`) for:
- User accounts
- Refresh tokens with expiration metadata

**For production:** Replace the in-memory store with a persistent database (PostgreSQL, MongoDB, etc.).

## Testing

Run the integration tests:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

### Test Coverage

The test suite covers:
- User signup with validation
- Duplicate email detection
- Password strength requirements
- User login with valid/invalid credentials
- Token refresh with rotation
- Refresh token reuse prevention
- Protected route access control
- Authorization header validation
- Google OAuth placeholder behavior

## Architecture

### Directory Structure

```
app/api/auth/
├── signup/
│   └── route.ts          # Signup endpoint
├── login/
│   └── route.ts          # Login endpoint
├── refresh/
│   └── route.ts          # Token refresh endpoint
└── google/
    └── route.ts          # Google OAuth placeholder

lib/
├── auth/
│   ├── jwt.ts            # JWT generation and verification
│   ├── password.ts       # Password hashing and validation
│   ├── service.ts        # Authentication business logic
│   └── store.ts          # In-memory data store
└── middleware/
    └── auth.ts           # Authentication middleware

types/
└── auth.ts               # TypeScript type definitions

__tests__/api/auth/
├── signup.test.ts        # Signup endpoint tests
├── login.test.ts         # Login endpoint tests
├── refresh.test.ts       # Refresh endpoint tests
├── google.test.ts        # Google OAuth tests
└── protected.test.ts     # Protected route tests
```

### Service Layer

The `lib/auth/service.ts` module contains the core authentication logic:
- `signup(email, password)` - User registration
- `login(email, password)` - User authentication
- `refresh(refreshToken)` - Token refresh with rotation

### Middleware Layer

The `lib/middleware/auth.ts` module provides:
- `requireAuth(request)` - Enforce authentication
- `optionalAuth(request)` - Optional authentication
- `createAuthResponse(statusCode, message, code)` - Standardized error responses

## Future Enhancements

1. **Google OAuth Implementation**
   - Implement the OAuth flow in `/api/auth/google`
   - Add Google OAuth client configuration
   - Handle user profile retrieval and account linking

2. **Password Reset**
   - Add forgot password endpoint
   - Generate password reset tokens
   - Email integration for reset links

3. **Email Verification**
   - Send verification emails on signup
   - Add email verification endpoint
   - Require verified email for sensitive operations

4. **Multi-Factor Authentication (MFA)**
   - TOTP-based 2FA
   - SMS verification
   - Backup codes

5. **Session Management**
   - List active sessions
   - Revoke specific sessions
   - Device tracking

6. **Rate Limiting**
   - Prevent brute force attacks
   - Limit signup attempts
   - Throttle API requests

7. **Persistent Database**
   - Replace in-memory store
   - Add database migrations
   - Implement proper indexing

## Error Codes Reference

| Code | Status | Description |
|------|--------|-------------|
| `MISSING_FIELDS` | 400 | Required fields are missing |
| `INVALID_EMAIL` | 400 | Email format is invalid |
| `INVALID_PASSWORD` | 400 | Password doesn't meet requirements |
| `EMAIL_EXISTS` | 409 | Email is already registered |
| `INVALID_CREDENTIALS` | 401 | Email or password is incorrect |
| `MISSING_TOKEN` | 400 | Token is missing from request |
| `INVALID_TOKEN` | 401 | Token is invalid or malformed |
| `TOKEN_NOT_FOUND` | 401 | Token not found in store |
| `TOKEN_EXPIRED` | 401 | Token has expired |
| `USER_NOT_FOUND` | 404 | User account not found |
| `UNAUTHORIZED` | 401 | Authorization failed |
| `NOT_IMPLEMENTED` | 501 | Feature not yet implemented |
| `INTERNAL_ERROR` | 500 | Internal server error |
