# JWT Auth Module - Quick Reference

## Quick Start

### 1. Set Environment Variables

```bash
cp .env.example .env
# Edit .env with your own secrets
```

### 2. Run Tests

```bash
npm test
```

### 3. Start Development Server

```bash
npm run dev
```

## API Endpoints

### Signup
```bash
POST /api/auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123"
}
```

### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123"
}
```

### Refresh Token
```bash
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Access Protected Route
```bash
GET /api/protected
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

## Code Snippets

### Protect a Route

```typescript
import { requireAuth } from '@/lib/middleware/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    // Your logic here
    return NextResponse.json({ user });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }
}
```

### Optional Auth

```typescript
import { optionalAuth } from '@/lib/middleware/auth';

export async function GET(request: NextRequest) {
  const user = await optionalAuth(request);
  // user is null if not authenticated
  return NextResponse.json({ 
    message: user ? `Hello ${user.email}` : 'Hello guest' 
  });
}
```

### Client-Side Login

```typescript
async function login(email: string, password: string) {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  
  const data = await response.json();
  localStorage.setItem('accessToken', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
  return data;
}
```

### Make Authenticated Request

```typescript
const token = localStorage.getItem('accessToken');
const response = await fetch('/api/protected', {
  headers: {
    'Authorization': `Bearer ${token}`,
  },
});
```

## Password Requirements

- ✓ Minimum 8 characters
- ✓ At least one uppercase letter
- ✓ At least one lowercase letter
- ✓ At least one number

## Token Expiration

- **Access Token:** 15 minutes (configurable)
- **Refresh Token:** 7 days (configurable)

## Error Codes

| Code | Meaning |
|------|---------|
| `EMAIL_EXISTS` | Email already registered |
| `INVALID_CREDENTIALS` | Wrong email/password |
| `INVALID_PASSWORD` | Password too weak |
| `INVALID_TOKEN` | Token invalid/expired |
| `TOKEN_NOT_FOUND` | Refresh token not found |
| `UNAUTHORIZED` | Auth required |

## Testing

### Run All Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Run Specific Test File
```bash
npm test signup.test.ts
```

## Common Tasks

### Add New Protected Route

1. Create route file in `app/api/your-route/route.ts`
2. Import and use `requireAuth` middleware
3. Access user data from returned payload

### Customize Token Expiry

Edit `.env`:
```env
ACCESS_TOKEN_EXPIRY=30m
REFRESH_TOKEN_EXPIRY=14d
```

### Reset Test Data

```typescript
import { authStore } from '@/lib/auth/store';
authStore.reset(); // Clears all users and tokens
```

## Documentation Files

- **AUTH_README.md** - Complete API documentation
- **USAGE_EXAMPLES.md** - Code examples
- **IMPLEMENTATION_SUMMARY.md** - Technical overview
- **QUICK_REFERENCE.md** - This file

## Support

For detailed documentation, see:
- [AUTH_README.md](./AUTH_README.md) - Full API documentation
- [USAGE_EXAMPLES.md](./USAGE_EXAMPLES.md) - Practical examples

## Testing Checklist

- [x] Signup with valid credentials
- [x] Signup with duplicate email
- [x] Login with valid credentials
- [x] Login with invalid credentials
- [x] Refresh token flow
- [x] Protected route access
- [x] Token expiration handling
- [x] Password validation
- [x] Email validation
