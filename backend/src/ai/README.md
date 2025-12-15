# AI Service Placeholders

A comprehensive, modular AI service foundation designed for easy integration with real AI services while providing mock data for development and testing.

## Overview

This AI service layer provides a complete foundation for building AI-powered applications with:

- **Prompt Template Management** - Reusable, versioned prompt templates with validation
- **Persona Engine** - Context-aware AI personas with different expertise areas and communication styles  
- **Google ADK Integration** - Wrapper for Google AI services with mock data support
- **RAG Ready Hooks** - Retrieval Augmented Generation utilities for document-aware responses
- **Structured Responses** - Support for text, steps, tables, and diagrams
- **Comprehensive Logging** - Full invocation tracking and performance monitoring
- **Fallback Handling** - Robust error handling and retry mechanisms

## Quick Start

### Basic Usage

```typescript
import { quickAI, defaultAIService } from './backend/src/ai';

// Quick AI call with default settings
const result = await quickAI('Analyze this sales data', 'text');
console.log(result.data?.text);

// Using the full service with custom options
const customResult = await defaultAIService.generateText(
  'Create a comprehensive marketing strategy',
  {
    personaId: 'creative-writer',
    format: {
      responseType: 'steps',
      verbosity: 'detailed'
    }
  }
);
```

### Creating a Custom Service

```typescript
import { createAIService } from './backend/src/ai';

const aiService = createAIService({
  googleAI: {
    useMockData: true, // Set to false when integrating real Google AI
    apiKey: 'your-google-ai-api-key'
  },
  defaults: {
    personaId: 'technical-consultant',
    timeoutMs: 30000
  },
  rag: {
    enabled: true,
    vectorDb: {
      connectionString: 'your-vector-db-connection',
      collectionName: 'documents'
    }
  }
});
```

## Architecture

### Core Components

#### 1. Prompt Template Manager
Manages reusable prompt templates with variable substitution and validation.

```typescript
import { PromptTemplateManager } from './backend/src/ai';

const templateManager = new PromptTemplateManager();

// Register a template
const template = {
  id: 'analysis-template',
  name: 'Data Analysis Assistant',
  template: 'Analyze the following {{dataType}} data: {{data}}',
  placeholders: [
    {
      name: 'dataType',
      type: 'string',
      required: true,
      validation: { pattern: '^(sales|marketing|financial)$' }
    }
  ],
  // ... other template properties
};

templateManager.registerTemplate(template);

// Render template with variables
const rendered = templateManager.renderTemplate('analysis-template', {
  dataType: 'sales',
  data: 'Q1 revenue: $1.2M, Q2: $1.5M'
});
```

#### 2. Persona Engine
Manages AI personas with different characteristics and expertise.

```typescript
import { PersonaEngine } from './backend/src/ai';

const personaEngine = new PersonaEngine();

// Register a custom persona
const persona = {
  id: 'financial-analyst',
  name: 'Financial Analysis Expert',
  description: 'Senior financial analyst with 10+ years experience',
  expertise: ['financial modeling', 'risk assessment', 'portfolio analysis'],
  communicationStyle: {
    tone: 'professional',
    verbosity: 'detailed',
    format: 'structured'
  }
};

personaEngine.registerPersona(persona);

// Get persona for specific use case
const bestPersona = personaEngine.findBestPersona({
  requiredExpertise: ['financial modeling'],
  preferredTone: 'professional'
});
```

#### 3. Google ADK Wrapper
Provides unified interface for Google AI services.

```typescript
import { GoogleADKWrapper } from './backend/src/ai';

const googleAI = new GoogleADKWrapper({
  useMockData: true, // Set to false for production
  apiKey: 'your-google-ai-api-key',
  defaultModel: 'gemini-pro'
});

// Generate different response types
const textResponse = await googleAI.generateText('Explain quantum computing');
const stepsResponse = await googleAI.generateSteps('How to set up a business');
const tablesResponse = await googleAI.generateTables('Compare ML models');
const diagramsResponse = await googleAI.generateDiagrams('System architecture');
```

#### 4. RAG Hooks
Retrieval Augmented Generation utilities for document-aware responses.

```typescript
import { RAGHooks } from './backend/src/ai';

const ragHooks = new RAGHooks({
  enabled: true,
  vectorDb: {
    connectionString: 'your-vector-db',
    collectionName: 'knowledge-base'
  }
});

// Retrieve relevant documents
const retrievalResult = await ragHooks.retrieveDocuments({
  query: 'machine learning best practices',
  parameters: { maxResults: 5 }
});

// Build enhanced prompt with context
const enhancedPrompt = await ragHooks.buildEnhancedPrompt(
  originalPrompt,
  retrievalResult.data!,
  { ragParams: { maxRetrievedChunks: 3 } }
);
```

### Response Types

The service supports multiple response formats:

#### Text Response
```typescript
{
  id: 'response-123',
  text: 'Detailed text response content...',
  metadata: {
    personaId: 'data-analyst',
    timestamp: '2024-01-01T00:00:00Z',
    confidence: 0.85
  }
}
```

#### Steps Response
```typescript
{
  id: 'response-124',
  text: 'Here are the steps to...',
  steps: [
    {
      stepNumber: 1,
      title: 'Initial Setup',
      description: 'Configure your environment...',
      actions: ['Download packages', 'Set up configuration'],
      estimatedTime: '10 minutes'
    }
  ],
  // ... other fields
}
```

#### Tables Response
```typescript
{
  id: 'response-125',
  text: 'Performance comparison results:',
  tables: [
    {
      title: 'Model Performance Comparison',
      columns: [
        { header: 'Model', type: 'string' },
        { header: 'Accuracy', type: 'number', format: '0.00' }
      ],
      rows: [
        { cells: ['GPT-4', 0.92], metadata: { highlighted: true } },
        { cells: ['Claude-3', 0.89] }
      ]
    }
  ]
}
```

#### Diagrams Response
```typescript
{
  id: 'response-126',
  text: 'System architecture overview:',
  diagrams: [
    {
      id: 'arch-diagram-1',
      title: 'Microservices Architecture',
      type: 'flowchart',
      data: {
        nodes: [
          { id: 'api-gateway', label: 'API Gateway', styling: { shape: 'circle' } }
        ],
        edges: [
          { id: 'e1', source: 'api-gateway', target: 'user-service', label: 'routes' }
        ]
      }
    }
  ]
}
```

## Configuration

### Environment Variables

```bash
# Google AI Configuration
GOOGLE_AI_API_KEY=your-api-key-here
GOOGLE_AI_MODEL=gemini-pro
GOOGLE_AI_REGION=us-central1

# Vector Database (for RAG)
VECTOR_DB_URL=your-vector-db-connection
VECTOR_DB_API_KEY=your-vector-db-key

# Service Configuration
AI_SERVICE_LOG_LEVEL=info
AI_SERVICE_ENABLE_CACHE=true
AI_SERVICE_CACHE_TTL=3600
```

### Service Configuration Options

```typescript
const config: AIServiceConfig = {
  googleAI: {
    apiKey: process.env.GOOGLE_AI_API_KEY,
    defaultModel: 'gemini-pro',
    maxTokens: 2048,
    temperature: 0.7,
    useMockData: process.env.NODE_ENV !== 'production',
    enableCache: true,
    timeoutMs: 30000
  },
  rag: {
    enabled: true,
    vectorDb: {
      connectionString: process.env.VECTOR_DB_URL,
      collectionName: 'documents',
      dimension: 384,
      distanceMetric: 'cosine'
    },
    retrieval: {
      maxDocuments: 5,
      similarityThreshold: 0.7,
      maxContextLength: 4000
    }
  },
  defaults: {
    personaId: 'data-analyst',
    timeoutMs: 30000,
    enableLogging: true,
    useMockData: process.env.NODE_ENV !== 'production'
  }
};
```

## Integration Guide

### Phase 1: Development with Mock Data
1. Use default configuration with mock data enabled
2. Develop UI and application logic against the AI service interface
3. Test with deterministic mock responses
4. Build persona and template management features

### Phase 2: Google AI Integration
1. Obtain Google AI API credentials
2. Set `useMockData: false` in configuration
3. Add Google AI API key to environment variables
4. Test with real Google AI services

```typescript
// Production configuration
const productionConfig = {
  googleAI: {
    useMockData: false,
    apiKey: process.env.GOOGLE_AI_API_KEY,
    defaultModel: 'gemini-pro'
  },
  defaults: {
    useMockData: false
  }
};
```

### Phase 3: RAG Implementation
1. Set up vector database (Pinecone, Weaviate, ChromaDB, etc.)
2. Configure RAG hooks with connection details
3. Implement document indexing pipeline
4. Enable hybrid search capabilities

```typescript
// RAG-enabled configuration
const ragConfig = {
  rag: {
    enabled: true,
    vectorDb: {
      connectionString: process.env.PINECONE_API_URL,
      collectionName: 'knowledge-base',
      apiKey: process.env.PINECONE_API_KEY
    },
    embedding: {
      provider: 'openai',
      model: 'text-embedding-ada-002',
      apiKey: process.env.OPENAI_API_KEY
    }
  }
};
```

### Phase 4: Custom AI Models
The service architecture supports easy integration with other AI providers:

```typescript
// Example: OpenAI integration
class OpenAIWrapper {
  async generateText(prompt: string, options: GenerationOptions) {
    // Implement OpenAI integration
    // Maintain same interface as GoogleADKWrapper
  }
}

// Service supports multiple AI backends
const customService = createAIService({
  googleAI: { /* config */ },
  customWrappers: {
    openai: new OpenAIWrapper(),
    anthropic: new AnthropicWrapper()
  }
});
```

## API Reference

### Core Service Methods

#### `generateText(prompt, options)`
Generates a text response from AI.

```typescript
const result = await aiService.generateText('Explain machine learning', {
  personaId: 'technical-consultant',
  format: {
    responseType: 'text',
    verbosity: 'detailed'
  },
  performance: {
    timeoutMs: 15000,
    enableCache: true
  }
});
```

#### `generateSteps(prompt, options)`
Generates step-by-step instructions.

```typescript
const steps = await aiService.generateSteps('How to deploy a React app', {
  personaId: 'technical-consultant',
  format: { verbosity: 'comprehensive' }
});
```

#### `generateTables(prompt, options)`
Generates structured table data.

```typescript
const tables = await aiService.generateTables('Compare frontend frameworks', {
  personaId: 'technical-consultant'
});
```

#### `generateDiagrams(prompt, options)`
Generates diagram specifications.

```typescript
const diagrams = await aiService.generateDiagrams('System architecture for e-commerce', {
  personaId: 'technical-consultant'
});
```

### Utility Functions

#### `quickAI(prompt, type, personaId)`
Quick AI call for common use cases.

```typescript
const result = await quickAI('Analyze this data', 'text', 'data-analyst');
```

#### `getAvailablePersonas()`
Get list of available personas.

```typescript
const personas = await getAvailablePersonas();
console.log(personas.map(p => ({ id: p.id, name: p.name })));
```

## Error Handling

All service methods return `AIResult<T>` objects with consistent error handling:

```typescript
interface AIResult<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    retryable: boolean;
  };
  metrics?: {
    processingTime: number;
    startedAt: Date;
    completedAt: Date;
  };
}

// Error handling example
const result = await aiService.generateText('Some prompt');
if (!result.success) {
  console.error('AI generation failed:', result.error?.message);
  
  // Check if retry is recommended
  if (result.error?.retryable) {
    // Implement retry logic
  }
  
  // Use fallback response
  const fallback = getFallbackResponse();
  return fallback;
}

// Process successful result
console.log('Generated text:', result.data?.text);
```

## Logging and Monitoring

The service provides comprehensive logging for all operations:

```typescript
// Get service statistics
const stats = aiService.getStatistics();
console.log('Total invocations:', stats.totalInvocations);
console.log('Success rate:', (stats.successRate * 100).toFixed(1) + '%');
console.log('Average processing time:', stats.averageProcessingTime + 'ms');

// Recent invocations
stats.recentInvocations.forEach(log => {
  console.log(`${log.method} at ${log.timestamp}: ${log.processingTime}ms`);
});

// Component-specific statistics
console.log('Prompt templates:', stats.componentStats.promptTemplates);
console.log('Personas:', stats.componentStats.personas);
console.log('RAG stats:', stats.componentStats.rag);
```

## Best Practices

### 1. Prompt Design
- Use template variables instead of hardcoding values
- Validate all template placeholders
- Keep prompts concise but comprehensive
- Use personas to maintain consistent communication styles

### 2. Error Handling
- Always check `result.success` before processing data
- Implement fallback responses for critical operations
- Use retry logic for transient failures
- Log errors for debugging and monitoring

### 3. Performance Optimization
- Enable caching for frequently used prompts
- Set appropriate timeouts based on use case
- Use RAG for document-heavy applications
- Monitor processing times and adjust accordingly

### 4. Testing
- Use mock data for unit tests
- Create test personas with known characteristics
- Test all response formats (text, steps, tables, diagrams)
- Verify error handling scenarios

## Roadmap

### Immediate (Phase 1)
- ✅ Mock data generation
- ✅ Basic service architecture
- ✅ Structured response support
- ✅ Persona management
- ✅ Prompt template system

### Short Term (Phase 2-3)
- 🔄 Real Google AI integration
- 🔄 Vector database integration for RAG
- 🔄 Production configuration
- 🔄 Enhanced error handling
- 🔄 Performance optimization

### Medium Term (Phase 4-5)
- ⏳ Multiple AI provider support (OpenAI, Anthropic)
- ⏳ Advanced RAG features (hybrid search, query expansion)
- ⏳ Real-time streaming responses
- ⏳ A/B testing for prompts and personas
- ⏳ Advanced analytics and monitoring

### Long Term (Phase 6+)
- ⏳ Custom model fine-tuning
- ⏳ Multi-modal AI support (images, audio)
- ⏳ Advanced persona learning
- ⏳ Enterprise features (SSO, audit logs)
- ⏳ Scalable deployment architecture

## Contributing

When extending this AI service layer:

1. **Maintain Interface Consistency**: All new AI providers should implement the same interface
2. **Preserve Mock Data Support**: Ensure mock implementations for testing
3. **Add Comprehensive Tests**: Include unit tests for all new functionality
4. **Document Extensions**: Update this README with new features and capabilities
5. **Follow TypeScript Best Practices**: Use strict typing and proper error handling

## License

This AI service layer is designed to be framework-agnostic and can be integrated into any TypeScript/Node.js project.

---

## Support

For questions, issues, or contributions to this AI service foundation:

1. Check the existing documentation and code examples
2. Review the type definitions in `/backend/src/ai/types.ts`
3. Examine the mock implementations for integration patterns
4. Test with the provided sample personas and templates

This foundation provides everything needed to build sophisticated AI-powered applications while maintaining flexibility for future AI service integrations.