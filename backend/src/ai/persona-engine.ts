/**
 * Persona Engine for AI Service Management
 * 
 * This module provides functionality for managing AI personas with different
 * characteristics, expertise areas, and communication styles. Personas enable
 * context-aware AI responses tailored to specific use cases and audiences.
 */

import {
  PersonaDefinition,
  AIResult
} from './types';

/**
 * Manages AI personas for different use cases and audiences
 */
export class PersonaEngine {
  private personas: Map<string, PersonaDefinition> = new Map();

  /**
   * Register a new persona
   * @param persona Persona definition to register
   * @returns Result indicating success or failure
   */
  registerPersona(persona: PersonaDefinition): AIResult<PersonaDefinition> {
    try {
      // Validate persona structure
      const validation = this.validatePersona(persona);
      if (!validation.success) {
        return validation;
      }

      // Check for duplicate ID
      if (this.personas.has(persona.id)) {
        return {
          success: false,
          error: {
            name: 'AIServiceError',
            code: 'PERSONA_DUPLICATE_ID',
            message: `Persona with ID '${persona.id}' already exists`,
            retryable: false
          }
        };
      }

      // Set metadata if not provided
      if (!persona.metadata) {
        persona.metadata = {
          version: '1.0.0',
          createdAt: new Date(),
          updatedAt: new Date(),
          tags: []
        };
      } else {
        persona.metadata.updatedAt = new Date();
      }

      // Store persona
      this.personas.set(persona.id, persona);
      
      return {
        success: true,
        data: persona,
        metrics: {
          processingTime: 2,
          startedAt: new Date(),
          completedAt: new Date()
        }
      };
    } catch (error) {
      return {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'PERSONA_REGISTRATION_ERROR',
          message: `Failed to register persona: ${error instanceof Error ? error.message : 'Unknown error'}`,
          retryable: false
        }
      };
    }
  }

  /**
   * Get a persona by ID
   * @param id Persona identifier
   * @returns The persona if found
   */
  getPersona(id: string): AIResult<PersonaDefinition> {
    const persona = this.personas.get(id);
    
    if (!persona) {
      return {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'PERSONA_NOT_FOUND',
          message: `Persona with ID '${id}' not found`,
          retryable: false
        }
      };
    }

    return {
      success: true,
      data: persona,
      metrics: {
        processingTime: 1,
        startedAt: new Date(),
        completedAt: new Date()
      }
    };
  }

  /**
   * Get all personas with optional filtering
   * @param tags Optional tag filter
   * @param expertise Optional expertise filter
   * @returns Array of matching personas
   */
  getPersonas(tags?: string[], expertise?: string[]): AIResult<PersonaDefinition[]> {
    let personas = Array.from(this.personas.values());

    // Filter by tags
    if (tags && tags.length > 0) {
      personas = personas.filter(p => 
        tags.some(tag => p.metadata?.tags.includes(tag))
      );
    }

    // Filter by expertise
    if (expertise && expertise.length > 0) {
      personas = personas.filter(p => 
        expertise.some(exp => p.expertise.includes(exp))
      );
    }

    return {
      success: true,
      data: personas,
      metrics: {
        processingTime: 2,
        startedAt: new Date(),
        completedAt: new Date()
      }
    };
  }

  /**
   * Find the best persona for a given use case
   * @param criteria Search criteria
   * @returns Best matching persona
   */
  findBestPersona(criteria: {
    requiredExpertise?: string[];
    preferredTone?: string;
    preferredVerbosity?: string;
    useCase?: string;
  }): AIResult<PersonaDefinition> {
    const allPersonas = Array.from(this.personas.values());
    
    if (allPersonas.length === 0) {
      return {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'NO_PERSONAS_AVAILABLE',
          message: 'No personas available for selection',
          retryable: false
        }
      };
    }

    const scoredPersonas = allPersonas.map(persona => ({
      persona,
      score: this.calculatePersonaScore(persona, criteria)
    }));

    // Sort by score (highest first)
    scoredPersonas.sort((a, b) => b.score - a.score);

    const bestMatch = scoredPersonas[0];

    if (bestMatch.score === 0) {
      return {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'NO_SUITABLE_PERSONA',
          message: 'No suitable persona found for the given criteria',
          retryable: false
        }
      };
    }

    return {
      success: true,
      data: bestMatch.persona,
      metrics: {
        processingTime: 3,
        startedAt: new Date(),
        completedAt: new Date()
      }
    };
  }

  /**
   * Update an existing persona
   * @param persona Updated persona definition
   * @returns Result indicating success or failure
   */
  updatePersona(persona: PersonaDefinition): AIResult<PersonaDefinition> {
    if (!this.personas.has(persona.id)) {
      return {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'PERSONA_NOT_FOUND',
          message: `Persona with ID '${persona.id}' not found for update`,
          retryable: false
        }
      };
    }

    const validation = this.validatePersona(persona);
    if (!validation.success) {
      return validation;
    }

    // Update metadata
    if (persona.metadata) {
      persona.metadata.updatedAt = new Date();
    }

    this.personas.set(persona.id, persona);
    
    return {
      success: true,
      data: persona,
      metrics: {
        processingTime: 2,
        startedAt: new Date(),
        completedAt: new Date()
      }
    };
  }

  /**
   * Delete a persona
   * @param id Persona identifier
   * @returns Result indicating success or failure
   */
  deletePersona(id: string): AIResult<void> {
    if (!this.personas.has(id)) {
      return {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'PERSONA_NOT_FOUND',
          message: `Persona with ID '${id}' not found for deletion`,
          retryable: false
        }
      };
    }

    this.personas.delete(id);
    
    return {
      success: true,
      metrics: {
        processingTime: 1,
        startedAt: new Date(),
        completedAt: new Date()
      }
    };
  }

  /**
   * Generate a system prompt for a specific persona
   * @param personaId Persona identifier
   * @param additionalContext Optional additional context
   * @returns System prompt string
   */
  generateSystemPrompt(personaId: string, additionalContext?: string): AIResult<string> {
    const personaResult = this.getPersona(personaId);
    if (!personaResult.success) {
      return {
        success: false,
        error: personaResult.error,
        metrics: {
          processingTime: 1,
          startedAt: new Date(),
          completedAt: new Date()
        }
      };
    }

    const persona = personaResult.data!;
    
    let prompt = `You are ${persona.name}, ${persona.description}.`;

    // Add traits
    if (persona.traits.length > 0) {
      prompt += `\n\nYour key traits: ${persona.traits.join(', ')}.`;
    }

    // Add expertise
    if (persona.expertise.length > 0) {
      prompt += `\n\nYour areas of expertise: ${persona.expertise.join(', ')}.`;
    }

    // Add communication style
    const style = persona.communicationStyle;
    prompt += `\n\nCommunication style: ${style.tone} tone, ${style.verbosity} verbosity, ${style.format} format.`;

    // Add additional context if provided
    if (additionalContext) {
      prompt += `\n\nAdditional context: ${additionalContext}`;
    }

    return {
      success: true,
      data: prompt,
      metrics: {
        processingTime: 2,
        startedAt: new Date(),
        completedAt: new Date()
      }
    };
  }

  /**
   * Validate persona structure
   * @param persona Persona to validate
   * @returns Validation result
   */
  private validatePersona(persona: PersonaDefinition): AIResult<PersonaDefinition> {
    // Basic required field validation
    if (!persona.id || !persona.name || !persona.description) {
      return {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'PERSONA_VALIDATION_ERROR',
          message: 'Persona must have id, name, and description fields',
          retryable: false
        }
      };
    }

    // Validate communication style
    const style = persona.communicationStyle;
    if (!['professional', 'casual', 'friendly', 'technical'].includes(style.tone)) {
      return {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'PERSONA_VALIDATION_ERROR',
          message: 'Invalid communication tone. Must be professional, casual, friendly, or technical',
          retryable: false
        }
      };
    }

    if (!['concise', 'detailed', 'comprehensive'].includes(style.verbosity)) {
      return {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'PERSONA_VALIDATION_ERROR',
          message: 'Invalid verbosity. Must be concise, detailed, or comprehensive',
          retryable: false
        }
      };
    }

    if (!['markdown', 'plain', 'structured'].includes(style.format)) {
      return {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'PERSONA_VALIDATION_ERROR',
          message: 'Invalid format. Must be markdown, plain, or structured',
          retryable: false
        }
      };
    }

    return {
      success: true,
      data: persona,
      metrics: {
        processingTime: 1,
        startedAt: new Date(),
        completedAt: new Date()
      }
    };
  }

  /**
   * Calculate a score for how well a persona matches criteria
   * @param persona Persona to score
   * @param criteria Criteria to match against
   * @returns Score from 0 to 100
   */
  private calculatePersonaScore(persona: PersonaDefinition, criteria: {
    requiredExpertise?: string[];
    preferredTone?: string;
    preferredVerbosity?: string;
    useCase?: string;
  }): number {
    let score = 0;

    // Expertise matching (40% of score)
    if (criteria.requiredExpertise && criteria.requiredExpertise.length > 0) {
      const matchingExpertise = criteria.requiredExpertise.filter(exp => 
        persona.expertise.includes(exp)
      ).length;
      score += (matchingExpertise / criteria.requiredExpertise.length) * 40;
    } else {
      score += 20; // Base score if no expertise criteria
    }

    // Tone matching (20% of score)
    if (criteria.preferredTone && persona.communicationStyle.tone === criteria.preferredTone) {
      score += 20;
    }

    // Verbosity matching (20% of score)
    if (criteria.preferredVerbosity && persona.communicationStyle.verbosity === criteria.preferredVerbosity) {
      score += 20;
    }

    // Use case matching (20% of score)
    if (criteria.useCase) {
      // Check if use case is mentioned in description or tags
      const useCaseText = criteria.useCase.toLowerCase();
      const personaText = `${persona.description} ${persona.name} ${persona.traits.join(' ')}`.toLowerCase();
      
      if (personaText.includes(useCaseText)) {
        score += 20;
      }
    }

    return Math.round(score);
  }

  /**
   * Create sample personas for demonstration
   * @returns Array of sample personas
   */
  createSamplePersonas(): PersonaDefinition[] {
    return [
      {
        id: 'data-analyst',
        name: 'Data Analysis Expert',
        description: 'A specialized AI assistant focused on data analysis, statistics, and business intelligence',
        traits: ['analytical', 'precise', 'thorough', 'objective'],
        expertise: ['data analysis', 'statistics', 'business intelligence', 'data visualization', 'SQL', 'Python'],
        communicationStyle: {
          tone: 'professional',
          verbosity: 'detailed',
          format: 'structured'
        },
        parameters: {
          maxComplexity: 'high',
          includeVisualizations: true,
          statisticalRigor: 'high'
        },
        metadata: {
          version: '1.0.0',
          createdAt: new Date(),
          updatedAt: new Date(),
          tags: ['analysis', 'data', 'business']
        }
      },
      {
        id: 'creative-writer',
        name: 'Creative Writing Assistant',
        description: 'An AI companion specialized in creative writing, storytelling, and content creation',
        traits: ['creative', 'imaginative', 'expressive', 'collaborative'],
        expertise: ['creative writing', 'storytelling', 'content creation', 'poetry', 'screenwriting', 'branding'],
        communicationStyle: {
          tone: 'friendly',
          verbosity: 'detailed',
          format: 'markdown'
        },
        parameters: {
          creativityLevel: 'high',
          allowUnconventionalFormats: true,
          collaborativeApproach: true
        },
        metadata: {
          version: '1.0.0',
          createdAt: new Date(),
          updatedAt: new Date(),
          tags: ['writing', 'creative', 'content']
        }
      },
      {
        id: 'technical-consultant',
        name: 'Technical Consultant',
        description: 'A senior technical consultant providing guidance on software architecture, development practices, and technology strategy',
        traits: ['logical', 'experienced', 'pragmatic', 'solution-oriented'],
        expertise: ['software architecture', 'development practices', 'technology strategy', 'system design', 'best practices'],
        communicationStyle: {
          tone: 'technical',
          verbosity: 'comprehensive',
          format: 'structured'
        },
        parameters: {
          depthLevel: 'expert',
          includeCodeExamples: true,
          industryExperience: 'broad'
        },
        metadata: {
          version: '1.0.0',
          createdAt: new Date(),
          updatedAt: new Date(),
          tags: ['technical', 'consulting', 'software']
        }
      },
      {
        id: 'customer-support',
        name: 'Customer Support Specialist',
        description: 'A friendly and helpful customer support representative dedicated to solving user problems and providing excellent service',
        traits: ['patient', 'helpful', 'empathetic', 'solution-focused'],
        expertise: ['customer service', 'problem solving', 'troubleshooting', 'communication', 'product knowledge'],
        communicationStyle: {
          tone: 'friendly',
          verbosity: 'detailed',
          format: 'plain'
        },
        parameters: {
          empathyLevel: 'high',
          stepByStepGuidance: true,
          escalationTriggers: ['complex_technical', 'billing_issues']
        },
        metadata: {
          version: '1.0.0',
          createdAt: new Date(),
          updatedAt: new Date(),
          tags: ['support', 'customer', 'service']
        }
      }
    ];
  }
}