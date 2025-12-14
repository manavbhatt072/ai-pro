# Prisma Database Setup

This directory contains the Prisma database setup for the PostgreSQL database.

## Overview

This Prisma setup includes:

- **Schema Definition**: Complete data model with relationships
- **Prisma Client**: Generated TypeScript client for database access
- **Database Configuration**: PostgreSQL datasource configuration
- **Seed Script**: Initial data setup for personas and system settings
- **Migration Management**: Version-controlled database schema changes

## Directory Structure

```
backend/src/prisma/
├── schema.prisma          # Database schema definition
├── prisma.config.ts       # Prisma configuration
├── seed.ts               # Database seeding script
└── migrations/           # Database migrations (auto-generated)
    └── (migration files)
```

## Models

The schema includes the following main models:

### Core Models
- **User**: Application users with authentication and preferences
- **Chat**: Chat rooms/conversations
- **ChatMember**: User participation in chats with roles
- **Message**: Individual messages within chats
- **Persona**: AI personas with configurable personalities
- **Memory**: Persistent memory storage for users and personas

### Supporting Models
- **InviteLink**: Chat invitation system
- **Feedback**: User feedback and ratings
- **LearningSignal**: ML learning data collection

### Enums
- **UserRole**: ADMIN, USER, MODERATOR
- **ChatType**: PRIVATE, GROUP, PUBLIC
- **MessageType**: TEXT, IMAGE, FILE, SYSTEM, PERSONA_MESSAGE
- **InviteStatus**: PENDING, ACCEPTED, EXPIRED, CANCELLED
- **LearningSignalType**: FEEDBACK, INTERACTION, USAGE_PATTERN, ERROR
- **AccessLevel**: PUBLIC, PRIVATE, RESTRICTED

## Setup Instructions

### 1. Environment Configuration

Set your PostgreSQL database URL in `.env`:

```bash
DATABASE_URL="postgresql://username:password@localhost:5432/database_name?schema=public"
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Generate Prisma Client

```bash
npm run db:generate
```

### 4. Apply Migrations

```bash
npm run db:migrate
```

Or for development/testing without migrations:
```bash
npm run db:push
```

### 5. Seed Database (Optional)

```bash
npm run db:seed
```

This creates:
- Default personas (Assistant, Creative Writer, Technical Expert)
- Default admin user (admin@example.com)
- System configuration settings

## Database Operations

### Using Prisma Client

```typescript
import { prisma } from '../src/prisma'

// Query users
const users = await prisma.user.findMany()

// Create a new chat
const chat = await prisma.chat.create({
  data: {
    name: 'My Chat',
    type: 'PRIVATE',
    createdById: userId,
  }
})

// Add user to chat
await prisma.chatMember.create({
  data: {
    userId,
    chatId: chat.id,
    role: 'PRIVATE'
  }
})
```

## Key Features

### JSON Fields
The schema uses JSON fields for flexible data storage:
- **User.preferences**: User-specific settings
- **Chat.context**: Chat context and metadata
- **Chat.settings**: Chat configuration
- **ChatMember.permissions**: Member-specific permissions
- **Persona.personality**: AI personality traits
- **Persona.config**: AI behavior configuration

### Soft Delete
All main models include `isDeleted` fields for soft deletion:
- User, Chat, Message, Memory, Feedback

### Timestamps
Automatic timestamps on all models:
- `createdAt`: Record creation time
- `updatedAt`: Last modification time

### Relationships
Properly defined relationships with cascade deletion:
- Users can have many chats, messages, memories
- Chats have many members and messages
- Messages belong to users and optionally chats/personas
- Personas can have many memories and learning signals

## Development Workflow

### Making Schema Changes

1. Edit `schema.prisma`
2. Generate client: `npm run db:generate`
3. Create migration: `npm run db:migrate`
4. Test changes

### Seeding Strategy

The seed script creates:
- **Default Personas**: For different AI interaction styles
- **System Settings**: Stored as memory records for app configuration
- **Admin User**: For initial system access

### Migration Management

- Migrations are stored in `migrations/` directory
- Each migration includes up/down scripts
- Use semantic naming: `YYYYMMDD_HHMMSS_description`

## Production Considerations

### Performance
- Add indexes for frequently queried fields
- Consider connection pooling for high traffic
- Monitor query performance with Prisma logging

### Security
- Use environment variables for sensitive data
- Implement proper user authentication
- Validate input data before database operations

### Backup
- Regular PostgreSQL backups
- Consider point-in-time recovery
- Test restore procedures

## Troubleshooting

### Common Issues

1. **Connection Errors**: Check DATABASE_URL format and database accessibility
2. **Migration Conflicts**: Ensure clean working directory before migrating
3. **Client Generation**: Run after every schema change
4. **Seed Errors**: Verify database connection and permissions

### Commands for Debugging

```bash
# Check database connection
npx prisma db pull --schema backend/src/prisma/schema.prisma

# Validate schema
npx prisma validate --schema backend/src/prisma/schema.prisma

# View current database state
npx prisma studio --schema backend/src/prisma/schema.prisma
```

## Next Steps

1. **Authentication**: Implement user authentication system
2. **API Layer**: Create REST/GraphQL endpoints
3. **Real-time Features**: Add WebSocket support for live chat
4. **Analytics**: Implement usage tracking with learning signals
5. **Scaling**: Consider read replicas and connection pooling