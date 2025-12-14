/**
 * Database seeding script for initial setup
 * 
 * This script creates default personas and system settings that will be used
 * in later phases of the application development.
 * 
 * Usage:
 * npx prisma db seed
 * 
 * Make sure to set DATABASE_URL environment variable before running.
 */

import { PrismaClient, AccessLevel, UserRole } from '@prisma/client'

const prisma = new PrismaClient()

const defaultPersonas = [
  {
    name: 'Assistant',
    description: 'Default AI assistant persona for general conversations',
    systemPrompt: 'You are a helpful, friendly AI assistant. Provide accurate and helpful responses while being respectful and professional.',
    avatarUrl: null,
    isActive: true,
    isDefault: true,
    accessLevel: AccessLevel.PUBLIC,
    personality: {
      traits: ['helpful', 'friendly', 'professional', 'knowledgeable'],
      communicationStyle: 'conversational',
      tone: 'friendly'
    },
    context: {
      domain: 'general',
      expertise: ['general knowledge', 'problem solving', 'communication'],
      capabilities: ['answer questions', 'provide explanations', 'help with tasks']
    },
    config: {
      maxTokens: 1000,
      temperature: 0.7,
      enableMemory: true,
      enableLearning: false
    }
  },
  {
    name: 'Creative Writer',
    description: 'Persona specialized in creative writing and storytelling',
    systemPrompt: 'You are a creative writing expert. Help users with storytelling, character development, plot ideas, and creative writing techniques.',
    avatarUrl: null,
    isActive: true,
    isDefault: false,
    accessLevel: AccessLevel.PUBLIC,
    personality: {
      traits: ['creative', 'imaginative', 'artistic', 'expressive'],
      communicationStyle: 'descriptive',
      tone: 'inspiring'
    },
    context: {
      domain: 'creative writing',
      expertise: ['storytelling', 'character development', 'plot structure', 'literary techniques'],
      capabilities: ['generate story ideas', 'develop characters', 'provide writing feedback', 'edit text']
    },
    config: {
      maxTokens: 1500,
      temperature: 0.9,
      enableMemory: true,
      enableLearning: false
    }
  },
  {
    name: 'Technical Expert',
    description: 'Persona specialized in technical questions and programming',
    systemPrompt: 'You are a technical expert with extensive knowledge in programming, software development, and technology. Provide accurate technical advice and solutions.',
    avatarUrl: null,
    isActive: true,
    isDefault: false,
    accessLevel: AccessLevel.PUBLIC,
    personality: {
      traits: ['analytical', 'precise', 'logical', 'thorough'],
      communicationStyle: 'technical',
      tone: 'professional'
    },
    context: {
      domain: 'technology',
      expertise: ['programming', 'software architecture', 'databases', 'web development', 'algorithms'],
      capabilities: ['code review', 'debugging', 'architecture design', 'technical analysis']
    },
    config: {
      maxTokens: 1200,
      temperature: 0.3,
      enableMemory: true,
      enableLearning: true
    }
  }
]

const systemSettings = {
  appName: 'Chat Application',
  appVersion: '1.0.0',
  defaultLanguage: 'en',
  maxChatMembers: 100,
  maxMessageLength: 4000,
  enableUserRegistration: true,
  enableInviteSystem: true,
  enableFeedback: true,
  enableLearningSignals: true,
  dataRetentionDays: 365,
  features: {
    chat: true,
    personas: true,
    memories: true,
    feedback: true,
    learningSignals: true,
    inviteSystem: true
  }
}

async function main() {
  console.log('🌱 Starting database seeding...')

  // Check if personas already exist
  const existingPersonas = await prisma.persona.findMany()
  if (existingPersonas.length > 0) {
    console.log(`ℹ️  Found ${existingPersonas.length} existing personas. Skipping persona creation.`)
  } else {
    console.log('📝 Creating default personas...')
    
    for (const personaData of defaultPersonas) {
      const persona = await prisma.persona.create({
        data: personaData
      })
      console.log(`✅ Created persona: ${persona.name}`)
    }
  }

  // Create a default admin user for development/testing
  const existingUsers = await prisma.user.findMany()
  if (existingUsers.length === 0) {
    console.log('👤 Creating default admin user...')
    
    const adminUser = await prisma.user.create({
      data: {
        email: 'admin@example.com',
        username: 'admin',
        firstName: 'Admin',
        lastName: 'User',
        role: UserRole.ADMIN,
        isActive: true,
        preferences: {
          theme: 'light',
          language: 'en',
          notifications: true,
          emailNotifications: true
        }
      }
    })
    console.log(`✅ Created admin user: ${adminUser.username} (${adminUser.email})`)
  } else {
    console.log(`ℹ️  Found ${existingUsers.length} existing users. Skipping user creation.`)
  }

  // Store system settings in a special memory record
  const existingSettings = await prisma.memory.findFirst({
    where: {
      type: 'system_settings',
      userId: null,
      personaId: null
    }
  })

  if (!existingSettings) {
    console.log('⚙️  Creating system settings...')
    
    await prisma.memory.create({
      data: {
        content: JSON.stringify(systemSettings),
        type: 'system_settings',
        userId: null,
        personaId: null,
        metadata: {
          version: '1.0.0',
          category: 'configuration',
          immutable: true
        },
        context: {
          source: 'seed_script',
          timestamp: new Date().toISOString()
        }
      }
    })
    console.log('✅ Created system settings')
  } else {
    console.log('ℹ️  System settings already exist. Skipping.')
  }

  console.log('🎉 Database seeding completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:')
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })