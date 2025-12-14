# User Profile API

A comprehensive REST API for managing user profiles, preferences, AI settings, and privacy controls with authentication and validation.

## Features

- **User Profile Management**: Fetch and update user profile information
- **Preferences**: Theme, notifications, dashboard settings
- **AI Settings**: Memory, learning mode, personalization controls
- **Privacy Controls**: Profile visibility, data sharing flags
- **Authentication**: JWT-based auth with session management
- **Validation**: Input validation using Zod schemas
- **Consistent API Responses**: Standard `{data, meta}` envelope format
- **Comprehensive Testing**: Unit and integration tests with Jest

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
The `.env` file is already configured with:
- Database URL (Prisma PostgreSQL)
- JWT Secret
- Server Port (3001)

### 3. Database Setup
```bash
# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# (Optional) Open Prisma Studio
npm run db:studio
```

### 4. Start the Backend Server
```bash
# Development mode
npm run dev:backend
```

The API will be available at `http://localhost:3001`

### 5. Run Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## API Endpoints

All endpoints are prefixed with `/api/user` and require authentication via Bearer token in the Authorization header.

### Authentication Endpoints
*(Authentication middleware included, additional auth endpoints can be added as needed)*

### User Profile Endpoints

#### GET `/api/user/profile`
Fetch the authenticated user's profile information.

**Response:**
```json
{
  "data": {
    "id": "user-id",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "avatar": "https://example.com/avatar.jpg",
    "isActive": true,
    "language": "en",
    "preferences": {
      "theme": "dark",
      "notifications": {
        "email": true,
        "push": false
      }
    },
    "aiSettings": {
      "memoryEnabled": true,
      "learningMode": "advanced"
    },
    "privacyFlags": {
      "profileVisibility": "private",
      "dataSharing": false
    },
    "createdAt": "2025-12-14T16:38:57.874Z",
    "updatedAt": "2025-12-14T16:38:57.874Z"
  },
  "meta": {
    "timestamp": "2025-12-14T16:38:57.874Z",
    "version": "1.0"
  }
}
```

#### PUT `/api/user/profile`
Update user profile information.

**Request:**
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "avatar": "https://example.com/new-avatar.jpg",
  "language": "es"
}
```

**Response:** Updated user profile (same format as GET)

### User Preferences Endpoints

#### GET `/api/user/preferences`
Fetch user preferences.

**Response:**
```json
{
  "data": {
    "theme": "dark",
    "notifications": {
      "email": true,
      "push": false,
      "inApp": true
    },
    "dashboard": {
      "layout": "grid",
      "widgets": ["recent-activity", "notifications"]
    }
  },
  "meta": {
    "timestamp": "2025-12-14T16:38:57.874Z",
    "version": "1.0"
  }
}
```

#### PUT `/api/user/preferences`
Update user preferences.

**Request:**
```json
{
  "theme": "light",
  "notifications": {
    "email": false,
    "push": true
  }
}
```

**Response:** Updated preferences (same format as GET)

### AI Settings Endpoints

#### GET `/api/user/ai-settings`
Fetch AI learning controls.

**Response:**
```json
{
  "data": {
    "memoryEnabled": true,
    "learningMode": "advanced",
    "personalizationLevel": "high",
    "dataCollection": true,
    "aiInsights": false
  },
  "meta": {
    "timestamp": "2025-12-14T16:38:57.874Z",
    "version": "1.0"
  }
}
```

#### PUT `/api/user/ai-settings`
Update AI learning controls.

**Request:**
```json
{
  "memoryEnabled": false,
  "learningMode": "basic",
  "personalizationLevel": "low"
}
```

**Response:** Updated AI settings (same format as GET)

### Privacy Flags Endpoints

#### GET `/api/user/privacy`
Fetch privacy flags.

**Response:**
```json
{
  "data": {
    "profileVisibility": "private",
    "activityStatus": false,
    "dataSharing": false,
    "analytics": true,
    "marketing": false
  },
  "meta": {
    "timestamp": "2025-12-14T16:38:57.874Z",
    "version": "1.0"
  }
}
```

#### PUT `/api/user/privacy`
Update privacy flags.

**Request:**
```json
{
  "profileVisibility": "public",
  "dataSharing": true,
  "marketing": false
}
```

**Response:** Updated privacy flags (same format as GET)

### Health Check

#### GET `/health`
Check API health status.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2025-12-14T16:38:57.874Z",
  "service": "User Profile API"
}
```

## Authentication

All user endpoints require authentication via JWT Bearer token:

```
Authorization: Bearer <your-jwt-token>
```

The API includes:
- JWT token validation
- Session management
- Token expiration handling
- User authorization checks

## Validation

All endpoints include comprehensive input validation using Zod schemas:

### Profile Validation
- `firstName`: 1-50 characters, optional
- `lastName`: 1-50 characters, optional
- `avatar`: Valid URL or empty string, optional
- `language`: 2-5 characters, optional

### Preferences Validation
- `theme`: 'light' | 'dark' | 'system'
- `notifications`: Object with boolean properties
- `dashboard`: Object with layout and widgets

### AI Settings Validation
- `memoryEnabled`: Boolean
- `learningMode`: 'basic' | 'advanced' | 'off'
- `personalizationLevel`: 'low' | 'medium' | 'high'
- `dataCollection`: Boolean
- `aiInsights`: Boolean

### Privacy Flags Validation
- `profileVisibility`: 'public' | 'private' | 'friends'
- `activityStatus`: Boolean
- `dataSharing`: Boolean
- `analytics`: Boolean
- `marketing`: Boolean

## Error Handling

All errors follow a consistent format:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "path": ["firstName"],
        "code": "too_small"
      }
    ]
  },
  "meta": {
    "timestamp": "2025-12-14T16:38:57.874Z"
  }
}
```

### Error Codes
- `UNAUTHORIZED`: Missing or invalid authentication
- `FORBIDDEN`: Invalid token
- `VALIDATION_ERROR`: Input validation failed
- `INTERNAL_ERROR`: Server error

## Database Schema

The API uses Prisma with PostgreSQL. The main models:

### User Model
- `id`: Unique identifier
- `email`: User email (unique)
- `firstName`, `lastName`: Optional name fields
- `avatar`: Optional avatar URL
- `isActive`: Account status
- `preferences`: JSON object for user preferences
- `language`: User language (default: 'en')
- `aiSettings`: JSON object for AI controls
- `privacyFlags`: JSON object for privacy settings
- `createdAt`, `updatedAt`: Timestamps

### Session Model
- `id`: Unique identifier
- `userId`: Reference to User
- `token`: JWT token
- `expiresAt`: Token expiration
- `createdAt`, `updatedAt`: Timestamps

## Testing

The project includes comprehensive test coverage:

### Unit Tests
- Controller logic testing
- Service layer testing
- Validation testing
- Mock-based testing for external dependencies

### Integration Tests
- Full API endpoint testing
- Authentication flow testing
- Database integration testing
- Request/response validation

### Test Commands
```bash
npm test              # Run all tests
npm run test:watch    # Watch mode
npm run test:coverage # With coverage report
```

## Project Structure

```
backend/
├── src/
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Authentication & other middleware
│   ├── routes/          # Route definitions
│   ├── services/        # Business logic & data access
│   ├── types/           # TypeScript interfaces & schemas
│   ├── tests/           # Test files
│   └── server.ts        # Express app setup
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── migrations/      # Database migrations
└── jest.config.js       # Jest configuration
```

## Technology Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Zod schemas
- **Testing**: Jest with Supertest
- **Development**: ts-node for development server

## Development

### Adding New Endpoints

1. Define types in `backend/src/types/index.ts`
2. Add validation schemas using Zod
3. Implement service methods in appropriate service files
4. Create controller methods
5. Add routes in the appropriate route file
6. Add authentication middleware if needed
7. Write tests for the new functionality

### Database Changes

1. Update `prisma/schema.prisma`
2. Run `npm run db:migrate` to create migration
3. Run `npm run db:generate` to update Prisma client

## API Response Format

All successful responses follow the pattern:
```json
{
  "data": <response_data>,
  "meta": {
    "timestamp": "ISO-8601 timestamp",
    "version": "API version"
  }
}
```

All error responses follow the pattern:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": <optional_error_details>
  },
  "meta": {
    "timestamp": "ISO-8601 timestamp"
  }
}
```

This implementation provides a robust, well-tested, and documented user profile management API with all the requested features.