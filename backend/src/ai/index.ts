/**
 * AI Service Index
 * 
 * Main entry point for all AI service modules including:
 * - Type definitions and interfaces
 * - Prompt template management
 * - Persona engine
 * - Google ADK integration wrapper
 * - RAG hooks and utilities
 * - Main AI service orchestration
 * 
 * This module provides a comprehensive foundation for AI integration
 * with mock data support for development and testing.
 */

// Type definitions
export * from './types';

// Core modules
export { PromptTemplateManager } from './prompt-templates';
export { PersonaEngine } from './persona-engine';
export { GoogleADKWrapper } from './google-adk-wrapper';
export { RAGHooks } from './rag-hooks';
export { AIService } from './ai-service';
export type { AIServiceConfig } from './ai-service';

// Convenience re-exports for common use cases
import { AIService } from './ai-service';
import type { AIServiceConfig } from './ai-service';
import { PersonaDefinition } from './types';

/**
 * Default AI Service instance for quick integration
 * 
 * This instance is pre-configured with mock data support and sample personas.
 * Perfect for development and testing before implementing real AI integrations.
 */
export const defaultAIService = new AIService({
  defaults: {
    useMockData: true,
    enableLogging: true,
    personaId: 'data-analyst'
  },
  googleAI: {
    useMockData: true
  },
  rag: {
    enabled: true
  }
});

/**
 * Quick start function for common AI operations
 * 
 * @param prompt The input prompt
 * @param type Response type ('text', 'steps', 'tables', 'diagrams')
 * @param personaId Optional persona ID (defaults to 'data-analyst')
 * @returns AI result with structured response
 * 
 * @example
 * ```typescript
 * import { quickAI } from './backend/src/ai';
 * 
 * const result = await quickAI('Analyze this data...', 'text', 'creative-writer');
 * console.log(result.data?.text);
 * ```
 */
export async function quickAI(
  prompt: string,
  type: 'text' | 'steps' | 'tables' | 'diagrams' = 'text',
  personaId: string = 'data-analyst'
) {
  const options = {
    personaId,
    format: {
      responseType: type,
      verbosity: 'standard' as const,
      includeMetadata: true,
      includeConfidence: false
    },
    performance: {
      timeoutMs: 10000,
      enableCache: true,
      enableFallback: true
    }
  };

  switch (type) {
    case 'text':
      return await defaultAIService.generateText(prompt, options);
    case 'steps':
      return await defaultAIService.generateSteps(prompt, options);
    case 'tables':
      return await defaultAIService.generateTables(prompt, options);
    case 'diagrams':
      return await defaultAIService.generateDiagrams(prompt, options);
    default:
      return await defaultAIService.generateText(prompt, options);
  }
}

/**
 * Create a customized AI service instance
 * 
 * @param config Configuration for the AI service
 * @returns New AI service instance
 * 
 * @example
 * ```typescript
 * import { createAIService } from './backend/src/ai';
 * 
 * const aiService = createAIService({
 *   googleAI: { useMockData: false, apiKey: 'your-api-key' },
 *   defaults: { personaId: 'technical-consultant' }
 * });
 * 
 * const result = await aiService.generateText('Explain machine learning...');
 * ```
 */
export function createAIService(config: AIServiceConfig): AIService {
  return new AIService(config);
}

/**
 * Utility function to get available personas
 * 
 * @returns Array of available personas
 * 
 * @example
 * ```typescript
 * import { getAvailablePersonas } from './backend/src/ai';
 * 
 * const personas = await getAvailablePersonas();
 * console.log('Available personas:', personas.map(p => p.name));
 * ```
 */
export async function getAvailablePersonas(): Promise<PersonaDefinition[]> {
  const result = await defaultAIService.getComponents().personaEngine.getPersonas();
  return result.success ? result.data! : [];
}

/**
 * Module version information
 */
export const AI_MODULE_INFO = {
  name: 'AI Service Placeholders',
  version: '1.0.0',
  description: 'Modular AI service foundation with mock data support',
  components: {
    types: 'TypeScript interfaces and types',
    promptTemplates: 'Prompt template management system',
    personaEngine: 'AI persona management and selection',
    googleADKWrapper: 'Google AI integration wrapper with mock support',
    ragHooks: 'RAG (Retrieval Augmented Generation) utilities',
    aiService: 'Main orchestration service'
  },
  features: [
    'Mock data generation for development',
    'Persona-driven AI responses',
    'Structured response formats (text, steps, tables, diagrams)',
    'Prompt template management',
    'RAG-ready hooks and utilities',
    'Comprehensive logging and monitoring',
    'Fallback handling mechanisms',
    'Configurable caching and performance'
  ],
  readyForIntegration: [
    'Google Gemini API',
    'OpenAI GPT models',
    'Vector databases (Pinecone, Weaviate, etc.)',
    'Embedding services (OpenAI, Cohere, etc.)',
    'Custom AI model integrations'
  ]
};