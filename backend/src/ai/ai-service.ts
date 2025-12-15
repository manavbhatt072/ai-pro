/**
 * AI Service - Main Orchestration Class
 * 
 * This service class provides a unified interface for all AI functionality,
 * integrating prompt templates, personas, Google ADK wrapper, and RAG hooks.
 * It logs all invocations and returns deterministic mock data for development
 * and testing purposes.
 */

import {
  PersonaDefinition,
  StructuredResponse,
  GenerationOptions,
  AIResult
} from './types';
import { PromptTemplateManager } from './prompt-templates';
import { PersonaEngine } from './persona-engine';
import { GoogleADKWrapper, GoogleAIConfig } from './google-adk-wrapper';
import { RAGHooks, RAGConfig, RAGGenerationOptions, RetrievalQuery } from './rag-hooks';

/**
 * Configuration for the main AI service
 */
export interface AIServiceConfig {
  /** Configuration for Google AI wrapper */
  googleAI?: GoogleAIConfig;
  
  /** Configuration for RAG hooks */
  rag?: RAGConfig;
  
  /** Default settings for the service */
  defaults?: {
    /** Default persona ID to use when none specified */
    personaId?: string;
    
    /** Default model to use */
    defaultModel?: string;
    
    /** Default timeout for requests */
    timeoutMs?: number;
    
    /** Whether to enable logging */
    enableLogging?: boolean;
    
    /** Whether to use mock data */
    useMockData?: boolean;
  };
  
  /** Service-level configuration */
  service?: {
    /** Maximum concurrent requests */
    maxConcurrency?: number;
    
    /** Rate limiting configuration */
    rateLimiting?: {
      enabled: boolean;
      requestsPerMinute?: number;
      burstLimit?: number;
    };
    
    /** Cache configuration */
    cache?: {
      enabled: boolean;
      ttl?: number;
      maxSize?: number;
    };
  };
}

/**
 * Service invocation log entry
 */
export interface ServiceLogEntry {
  /** Unique identifier for this invocation */
  id: string;
  
  /** Timestamp of the invocation */
  timestamp: Date;
  
  /** Service method that was called */
  method: string;
  
  /** Input parameters */
  parameters: Record<string, unknown>;
  
  /** Result of the operation */
  result?: AIResult<unknown>;
  
  /** Processing time in milliseconds */
  processingTime: number;
  
  /** Additional metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Main AI Service class
 * 
 * Provides unified interface for all AI functionality including:
 * - Prompt template management
 * - Persona-driven responses
 * - Google AI integration (with mock support)
 * - RAG-enhanced generation
 * - Comprehensive logging and monitoring
 * 
 * This service is designed to be easily replaceable with real AI integrations
 * while providing consistent behavior and comprehensive logging for development.
 */
export class AIService {
  private promptManager: PromptTemplateManager;
  private personaEngine: PersonaEngine;
  private googleAI: GoogleADKWrapper;
  private ragHooks: RAGHooks;
  private config: AIServiceConfig;
  private invocationLogs: ServiceLogEntry[] = [];
  private mockDataCounter = 0;

  /**
   * Initialize the AI Service with configuration
   * @param config Service configuration
   */
  constructor(config: AIServiceConfig = {}) {
    // Initialize configuration with defaults
    this.config = {
      googleAI: {
        useMockData: true,
        ...config.googleAI
      },
      rag: {
        enabled: true,
        ...config.rag
      },
      defaults: {
        personaId: 'default',
        defaultModel: 'gemini-pro',
        timeoutMs: 30000,
        enableLogging: true,
        useMockData: true,
        ...config.defaults
      },
      service: {
        maxConcurrency: 10,
        rateLimiting: {
          enabled: false,
          requestsPerMinute: 60,
          burstLimit: 10
        },
        cache: {
          enabled: true,
          ttl: 3600,
          maxSize: 1000,
          ...config.service?.cache
        },
        ...config.service
      }
    };

    // Initialize component services
    this.promptManager = new PromptTemplateManager();
    this.personaEngine = new PersonaEngine();
    this.googleAI = new GoogleADKWrapper(this.config.googleAI);
    this.ragHooks = new RAGHooks(this.config.rag);

    // Initialize with sample data
    this.initializeSampleData();

    // Log service initialization
    this.logInvocation('AIService.initialize', {
      config: this.sanitizeConfig(this.config)
    }, {
      success: true
    }, {
      componentInitialization: {
        promptManager: true,
        personaEngine: true,
        googleAI: true,
        ragHooks: true
      }
    });

    console.log('AI Service initialized with mock data support');
  }

  /**
   * Generate a text response using AI
   * @param prompt Input prompt
   * @param options Generation options
   * @returns Generated text response
   */
  async generateText(
    prompt: string,
    options?: Partial<GenerationOptions>
  ): Promise<AIResult<StructuredResponse>> {
    const startTime = Date.now();
    const invocationId = this.generateInvocationId();

    try {
      this.logInvocation('generateText', { prompt, options }, undefined, { invocationId });

      // Merge options with defaults
      const fullOptions: RAGGenerationOptions = {
        personaId: options?.personaId || this.config.defaults!.personaId!,
        format: {
          responseType: 'text',
          verbosity: 'standard',
          includeMetadata: true,
          includeConfidence: true,
          ...options?.format
        },
        performance: {
          timeoutMs: this.config.defaults!.timeoutMs!,
          enableCache: true,
          enableFallback: true,
          ...options?.performance
        },
        debug: {
          verbose: false,
          logPrompts: true,
          logResponses: true,
          ...options?.debug
        },
        ...options
      };

      // Get persona for this generation
      const personaResult = await this.personaEngine.getPersona(fullOptions.personaId);
      let persona: PersonaDefinition | null = null;
      
      if (personaResult.success) {
        persona = personaResult.data!;
      }

      // Generate system prompt if persona is available
      let systemPrompt = '';
      if (persona) {
        const systemPromptResult = await this.personaEngine.generateSystemPrompt(
          fullOptions.personaId,
          `User request: ${prompt.substring(0, 100)}...`
        );
        if (systemPromptResult.success) {
          systemPrompt = systemPromptResult.data!;
        }
      }

      // Build final prompt
      let finalPrompt = prompt;
      if (systemPrompt) {
        finalPrompt = `${systemPrompt}\n\nUser: ${prompt}`;
      }

      // Use RAG if enabled and requested
      if (fullOptions.enableRAG) {
        const ragResult = await this.processWithRAG(finalPrompt, fullOptions);
        if (ragResult.success && ragResult.data) {
          finalPrompt = ragResult.data;
        }
      }

      // Generate response using Google AI wrapper
      const response = await this.googleAI.generateText(finalPrompt, fullOptions);

      // Log successful invocation
      this.logInvocation('generateText', 
        { prompt, options }, 
        response, 
        { 
          invocationId,
          personaUsed: fullOptions.personaId,
          ragEnabled: fullOptions.enableRAG,
          processingTime: Date.now() - startTime
        } as Record<string, unknown>
      );

      return response;

    } catch (error) {
      const errorResult = {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'AI_SERVICE_GENERATION_ERROR',
          message: `Failed to generate text: ${error instanceof Error ? error.message : 'Unknown error'}`,
          service: 'ai-service',
          retryable: true
        },
        metrics: {
          processingTime: Date.now() - startTime,
          startedAt: new Date(startTime),
          completedAt: new Date()
        }
      };

      // Log failed invocation
      this.logInvocation('generateText', 
        { prompt, options }, 
        errorResult, 
        { 
          invocationId,
          error: true,
          processingTime: Date.now() - startTime
        }
      );

      return errorResult;
    }
  }

  /**
   * Generate a step-by-step response
   * @param prompt Input prompt
   * @param options Generation options
   * @returns Generated steps response
   */
  async generateSteps(
    prompt: string,
    options?: Partial<GenerationOptions>
  ): Promise<AIResult<StructuredResponse>> {
    const startTime = Date.now();
    const invocationId = this.generateInvocationId();

    try {
      this.logInvocation('generateSteps', { prompt, options }, undefined, { invocationId });

      const response = await this.googleAI.generateSteps(prompt, options);

      this.logInvocation('generateSteps', 
        { prompt, options }, 
        response, 
        { 
          invocationId,
          stepCount: response.data?.steps?.length || 0,
          processingTime: Date.now() - startTime
        }
      );

      return response;

    } catch (error) {
      const errorResult = {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'AI_SERVICE_STEPS_ERROR',
          message: `Failed to generate steps: ${error instanceof Error ? error.message : 'Unknown error'}`,
          service: 'ai-service',
          retryable: true
        },
        metrics: {
          processingTime: Date.now() - startTime,
          startedAt: new Date(startTime),
          completedAt: new Date()
        }
      };

      this.logInvocation('generateSteps', 
        { prompt, options }, 
        errorResult, 
        { 
          invocationId,
          error: true,
          processingTime: Date.now() - startTime
        }
      );

      return errorResult;
    }
  }

  /**
   * Generate a table response
   * @param prompt Input prompt
   * @param options Generation options
   * @returns Generated table response
   */
  async generateTables(
    prompt: string,
    options?: Partial<GenerationOptions>
  ): Promise<AIResult<StructuredResponse>> {
    const startTime = Date.now();
    const invocationId = this.generateInvocationId();

    try {
      this.logInvocation('generateTables', { prompt, options }, undefined, { invocationId });

      const response = await this.googleAI.generateTables(prompt, options);

      this.logInvocation('generateTables', 
        { prompt, options }, 
        response, 
        { 
          invocationId,
          tableCount: response.data?.tables?.length || 0,
          processingTime: Date.now() - startTime
        }
      );

      return response;

    } catch (error) {
      const errorResult = {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'AI_SERVICE_TABLES_ERROR',
          message: `Failed to generate tables: ${error instanceof Error ? error.message : 'Unknown error'}`,
          service: 'ai-service',
          retryable: true
        },
        metrics: {
          processingTime: Date.now() - startTime,
          startedAt: new Date(startTime),
          completedAt: new Date()
        }
      };

      this.logInvocation('generateTables', 
        { prompt, options }, 
        errorResult, 
        { 
          invocationId,
          error: true,
          processingTime: Date.now() - startTime
        }
      );

      return errorResult;
    }
  }

  /**
   * Generate a diagram response
   * @param prompt Input prompt
   * @param options Generation options
   * @returns Generated diagram response
   */
  async generateDiagrams(
    prompt: string,
    options?: Partial<GenerationOptions>
  ): Promise<AIResult<StructuredResponse>> {
    const startTime = Date.now();
    const invocationId = this.generateInvocationId();

    try {
      this.logInvocation('generateDiagrams', { prompt, options }, undefined, { invocationId });

      const response = await this.googleAI.generateDiagrams(prompt, options);

      this.logInvocation('generateDiagrams', 
        { prompt, options }, 
        response, 
        { 
          invocationId,
          diagramCount: response.data?.diagrams?.length || 0,
          processingTime: Date.now() - startTime
        }
      );

      return response;

    } catch (error) {
      const errorResult = {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'AI_SERVICE_DIAGRAMS_ERROR',
          message: `Failed to generate diagrams: ${error instanceof Error ? error.message : 'Unknown error'}`,
          service: 'ai-service',
          retryable: true
        },
        metrics: {
          processingTime: Date.now() - startTime,
          startedAt: new Date(startTime),
          completedAt: new Date()
        }
      };

      this.logInvocation('generateDiagrams', 
        { prompt, options }, 
        errorResult, 
        { 
          invocationId,
          error: true,
          processingTime: Date.now() - startTime
        }
      );

      return errorResult;
    }
  }

  /**
   * Process prompt with RAG enhancement
   * @param prompt Input prompt
   * @param options RAG generation options
   * @returns Enhanced prompt or null if RAG disabled
   */
  private async processWithRAG(
    prompt: string,
    options: RAGGenerationOptions
  ): Promise<AIResult<string>> {
    try {
      // Create retrieval query
      const retrievalQuery: RetrievalQuery = {
        query: options.customRetrievalQuery || prompt,
        parameters: {
          maxResults: options.ragParams?.maxRetrievedChunks || 3,
          similarityThreshold: options.ragParams?.similarityThreshold || 0.7,
          includeMetadata: true
        }
      };

      // Retrieve relevant documents
      const retrievalResult = await this.ragHooks.retrieveDocuments(retrievalQuery);
      if (!retrievalResult.success || !retrievalResult.data || retrievalResult.data.chunks.length === 0) {
        return {
          success: true,
          data: prompt,
          metrics: {
            processingTime: 0,
            startedAt: new Date(),
            completedAt: new Date()
          }
        };
      }

      // Build enhanced prompt with context
      return await this.ragHooks.buildEnhancedPrompt(prompt, retrievalResult.data, options);

    } catch (error) {
      return {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'RAG_PROCESSING_ERROR',
          message: `Failed to process with RAG: ${error instanceof Error ? error.message : 'Unknown error'}`,
          service: 'rag-system',
          retryable: false
        },
        metrics: {
          processingTime: 0,
          startedAt: new Date(),
          completedAt: new Date()
        }
      };
    }
  }

  /**
   * Get service statistics
   * @returns Service statistics
   */
  getStatistics(): {
    totalInvocations: number;
    successRate: number;
    averageProcessingTime: number;
    methodBreakdown: Record<string, number>;
    recentInvocations: ServiceLogEntry[];
    componentStats: {
      promptTemplates: number;
      personas: number;
      rag: ReturnType<RAGHooks['getStatistics']>;
      googleAI: ReturnType<GoogleADKWrapper['getCacheStats']>;
    };
  } {
    const totalInvocations = this.invocationLogs.length;
    const successfulInvocations = this.invocationLogs.filter(log => 
      log.result?.success === true
    ).length;
    const averageProcessingTime = totalInvocations > 0 
      ? this.invocationLogs.reduce((sum, log) => sum + log.processingTime, 0) / totalInvocations
      : 0;

    const methodBreakdown: Record<string, number> = {};
    this.invocationLogs.forEach(log => {
      methodBreakdown[log.method] = (methodBreakdown[log.method] || 0) + 1;
    });

    // Get component statistics
    const promptTemplatesResult = this.promptManager.getTemplates();
    const personasResult = this.personaEngine.getPersonas();

    return {
      totalInvocations,
      successRate: totalInvocations > 0 ? successfulInvocations / totalInvocations : 0,
      averageProcessingTime: Math.round(averageProcessingTime),
      methodBreakdown,
      recentInvocations: this.invocationLogs.slice(-10), // Last 10 invocations
      componentStats: {
        promptTemplates: promptTemplatesResult.success ? promptTemplatesResult.data!.length : 0,
        personas: personasResult.success ? personasResult.data!.length : 0,
        rag: this.ragHooks.getStatistics(),
        googleAI: this.googleAI.getCacheStats()
      }
    };
  }

  /**
   * Clear service logs
   */
  clearLogs(): void {
    this.invocationLogs = [];
    console.log('AI Service logs cleared');
  }

  /**
   * Update service configuration
   * @param newConfig New configuration options
   */
  updateConfig(newConfig: Partial<AIServiceConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    // Update component configurations
    if (newConfig.googleAI) {
      this.googleAI.updateConfig(newConfig.googleAI);
    }
    
    if (newConfig.rag) {
      this.ragHooks.updateConfig(newConfig.rag);
    }

    console.log('AI Service configuration updated');
  }

  /**
   * Get component services for advanced usage
   * @returns Component services
   */
  getComponents(): {
    promptManager: PromptTemplateManager;
    personaEngine: PersonaEngine;
    googleAI: GoogleADKWrapper;
    ragHooks: RAGHooks;
  } {
    return {
      promptManager: this.promptManager,
      personaEngine: this.personaEngine,
      googleAI: this.googleAI,
      ragHooks: this.ragHooks
    };
  }

  /**
   * Initialize service with sample data for demonstration
   */
  private initializeSampleData(): void {
    // Register sample personas
    const samplePersonas = this.personaEngine.createSamplePersonas();
    samplePersonas.forEach(persona => {
      this.personaEngine.registerPersona(persona);
    });

    // Register sample prompt template
    const sampleTemplate = this.promptManager.createSampleTemplate();
    this.promptManager.registerTemplate(sampleTemplate);

    console.log(`Initialized with ${samplePersonas.length} personas and 1 sample template`);
  }

  /**
   * Log service invocation
   * @param method Method name
   * @param parameters Input parameters
   * @param result Result of operation
   * @param metadata Additional metadata
   */
  private logInvocation(
    method: string,
    parameters: Record<string, unknown>,
    result?: AIResult<unknown>,
    metadata?: Record<string, unknown>
  ): void {
    if (!this.config.defaults!.enableLogging) {
      return;
    }

    const logEntry: ServiceLogEntry = {
      id: this.generateInvocationId(),
      timestamp: new Date(),
      method,
      parameters: this.sanitizeParameters(parameters),
      result,
      processingTime: (metadata?.processingTime as number) || 0,
      metadata
    };

    this.invocationLogs.push(logEntry);

    // Keep only recent logs to prevent memory issues
    if (this.invocationLogs.length > 1000) {
      this.invocationLogs = this.invocationLogs.slice(-500);
    }

    // Console logging for development
    if (this.config.defaults!.enableLogging && process.env.NODE_ENV !== 'production') {
      const status = result?.success ? '✓' : '✗';
      console.log(`${status} ${method}: ${result?.success ? 'Success' : 'Failed'} (${logEntry.processingTime}ms)`);
    }
  }

  /**
   * Sanitize parameters for logging (remove sensitive data)
   * @param parameters Parameters to sanitize
   * @returns Sanitized parameters
   */
  private sanitizeParameters(parameters: Record<string, unknown>): Record<string, unknown> {
    const sanitized = { ...parameters };
    
    // Remove or mask sensitive fields
    const sensitiveFields = ['apiKey', 'password', 'token', 'secret'];
    Object.keys(sanitized as Record<string, string>).forEach(key => {
      if (sensitiveFields.some(field => key.toLowerCase().includes(field.toLowerCase()))) {
        (sanitized as Record<string, string>)[key] = '***hidden***';
      }
    });

    return sanitized;
  }

  /**
   * Sanitize configuration for logging
   * @param config Configuration to sanitize
   * @returns Sanitized configuration
   */
  private sanitizeConfig(config: AIServiceConfig): AIServiceConfig {
    const sanitized = JSON.parse(JSON.stringify(config));
    
    // Mask API keys and sensitive data
    if (sanitized.googleAI?.apiKey) {
      sanitized.googleAI.apiKey = '***hidden***';
    }
    
    if (sanitized.rag?.embedding?.apiKey) {
      sanitized.rag.embedding.apiKey = '***hidden***';
    }

    return sanitized;
  }

  /**
   * Generate unique invocation ID
   * @returns Unique invocation ID
   */
  private generateInvocationId(): string {
    return `inv-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }
}