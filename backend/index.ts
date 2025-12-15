/**
 * Backend Module Index
 * 
 * This file serves as the main entry point for all backend functionality,
 * currently focused on AI services and placeholder implementations.
 */

// AI Services (main module)
export * from './src/ai';

/**
 * Backend module information
 */
export const BACKEND_MODULE_INFO = {
  name: 'Backend Services',
  version: '1.0.0',
  description: 'Backend services including AI integration layer',
  components: {
    ai: 'AI service placeholders and integration layer'
  },
  readyForIntegration: [
    'Google Gemini API',
    'OpenAI GPT models', 
    'Vector databases (Pinecone, Weaviate, ChromaDB)',
    'Embedding services',
    'Custom AI model integrations'
  ]
};