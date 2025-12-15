/**
 * Prompt Template Management System
 * 
 * This module provides functionality for managing, validating, and rendering
 * prompt templates for AI services. Templates support variable substitution,
 * validation, and versioning for consistent AI interactions.
 */

import {
  PromptTemplate,
  PromptPlaceholder,
  AIResult
} from './types';

/**
 * Manages prompt templates for AI interactions
 */
export class PromptTemplateManager {
  private templates: Map<string, PromptTemplate> = new Map();

  /**
   * Register a new prompt template
   * @param template The template to register
   * @returns Result indicating success or failure
   */
  registerTemplate(template: PromptTemplate): AIResult<PromptTemplate> {
    try {
      // Validate template structure
      const validation = this.validateTemplate(template);
      if (!validation.success) {
        return validation;
      }

      // Check for duplicate ID
      if (this.templates.has(template.id)) {
        return {
          success: false,
          error: {
            name: 'AIServiceError',
            code: 'TEMPLATE_DUPLICATE_ID',
            message: `Template with ID '${template.id}' already exists`,
            retryable: false
          }
        };
      }

      // Store template
      this.templates.set(template.id, template);
      
      return {
        success: true,
        data: template,
        metrics: {
          processingTime: 1,
          startedAt: new Date(),
          completedAt: new Date()
        }
      };
    } catch (error) {
      return {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'TEMPLATE_REGISTRATION_ERROR',
          message: `Failed to register template: ${error instanceof Error ? error.message : 'Unknown error'}`,
          retryable: false
        }
      };
    }
  }

  /**
   * Get a template by ID
   * @param id Template identifier
   * @returns The template if found
   */
  getTemplate(id: string): AIResult<PromptTemplate> {
    const template = this.templates.get(id);
    
    if (!template) {
      return {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'TEMPLATE_NOT_FOUND',
          message: `Template with ID '${id}' not found`,
          retryable: false
        }
      };
    }

    return {
      success: true,
      data: template,
      metrics: {
        processingTime: 1,
        startedAt: new Date(),
        completedAt: new Date()
      }
    };
  }

  /**
   * Render a template with provided variables
   * @param templateId Template identifier
   * @param variables Variables to substitute in the template
   * @returns Rendered prompt string
   */
  renderTemplate(templateId: string, variables: Record<string, unknown>): AIResult<string> {
    const templateResult = this.getTemplate(templateId);
    if (!templateResult.success) {
      return {
        success: false,
        error: templateResult.error,
        metrics: {
          processingTime: 1,
          startedAt: new Date(),
          completedAt: new Date()
        }
      };
    }

    const template = templateResult.data!;
    let renderedPrompt = template.template;

    try {
      // Validate variables against placeholders
      const validation = this.validateVariables(template, variables);
      if (!validation.success) {
        return {
          success: false,
          error: validation.error,
          metrics: {
            processingTime: 2,
            startedAt: new Date(),
            completedAt: new Date()
          }
        };
      }

      // Perform variable substitution
      for (const placeholder of template.placeholders) {
        const value = variables[placeholder.name];
        const replaced = this.substituteValue(value, placeholder.type);
        renderedPrompt = renderedPrompt.replace(
          new RegExp(`{{${placeholder.name}}}`, 'g'),
          replaced
        );
      }

      return {
        success: true,
        data: renderedPrompt,
        metrics: {
          processingTime: 5,
          startedAt: new Date(),
          completedAt: new Date()
        }
      };
    } catch (error) {
      return {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'TEMPLATE_RENDER_ERROR',
          message: `Failed to render template: ${error instanceof Error ? error.message : 'Unknown error'}`,
          retryable: false
        }
      };
    }
  }

  /**
   * Get all templates with optional filtering
   * @param category Optional category filter
   * @param tags Optional tag filter
   * @returns Array of matching templates
   */
  getTemplates(category?: string, tags?: string[]): AIResult<PromptTemplate[]> {
    let templates = Array.from(this.templates.values());

    // Filter by category
    if (category) {
      templates = templates.filter(t => t.category === category);
    }

    // Filter by tags
    if (tags && tags.length > 0) {
      templates = templates.filter(t => 
        tags.some(tag => t.tags.includes(tag))
      );
    }

    return {
      success: true,
      data: templates,
      metrics: {
        processingTime: 2,
        startedAt: new Date(),
        completedAt: new Date()
      }
    };
  }

  /**
   * Update an existing template
   * @param template Updated template
   * @returns Result indicating success or failure
   */
  updateTemplate(template: PromptTemplate): AIResult<PromptTemplate> {
    if (!this.templates.has(template.id)) {
      return {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'TEMPLATE_NOT_FOUND',
          message: `Template with ID '${template.id}' not found for update`,
          retryable: false
        }
      };
    }

    const validation = this.validateTemplate(template);
    if (!validation.success) {
      return validation;
    }

    this.templates.set(template.id, template);
    
    return {
      success: true,
      data: template,
      metrics: {
        processingTime: 2,
        startedAt: new Date(),
        completedAt: new Date()
      }
    };
  }

  /**
   * Delete a template
   * @param id Template identifier
   * @returns Result indicating success or failure
   */
  deleteTemplate(id: string): AIResult<void> {
    if (!this.templates.has(id)) {
      return {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'TEMPLATE_NOT_FOUND',
          message: `Template with ID '${id}' not found for deletion`,
          retryable: false
        }
      };
    }

    this.templates.delete(id);
    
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
   * Validate template structure
   * @param template Template to validate
   * @returns Validation result
   */
  private validateTemplate(template: PromptTemplate): AIResult<PromptTemplate> {
    // Basic required field validation
    if (!template.id || !template.name || !template.template) {
      return {
        success: false,
        error: {
          name: 'AIServiceError',
          code: 'TEMPLATE_VALIDATION_ERROR',
          message: 'Template must have id, name, and template fields',
          retryable: false
        }
      };
    }

    // Validate placeholder references in template
    const templatePlaceholderNames = template.template.match(/{{(\w+)}}/g)?.map(match => 
      match.replace(/[{}]/g, '')
    ) || [];

    const definedPlaceholderNames = template.placeholders.map(p => p.name);

    for (const placeholderName of templatePlaceholderNames) {
      if (!definedPlaceholderNames.includes(placeholderName)) {
        return {
          success: false,
          error: {
            name: 'AIServiceError',
            code: 'TEMPLATE_VALIDATION_ERROR',
            message: `Template references undefined placeholder: ${placeholderName}`,
            retryable: false
          }
        };
      }
    }

    return {
      success: true,
      data: template,
      metrics: {
        processingTime: 1,
        startedAt: new Date(),
        completedAt: new Date()
      }
    };
  }

  /**
   * Validate variables against template placeholders
   * @param template Template to validate against
   * @param variables Variables to validate
   * @returns Validation result
   */
  private validateVariables(template: PromptTemplate, variables: Record<string, unknown>): AIResult<void> {
    // Check required placeholders
    for (const placeholder of template.placeholders) {
      if (placeholder.required && !(placeholder.name in variables)) {
        return {
          success: false,
          error: {
            name: 'AIServiceError',
            code: 'TEMPLATE_VALIDATION_ERROR',
            message: `Required placeholder '${placeholder.name}' is missing`,
            retryable: false
          }
        };
      }

      // Apply validation rules if value is provided
      if (placeholder.name in variables) {
        const value = variables[placeholder.name];
        if (placeholder.validation && !this.validateValue(value, placeholder)) {
          return {
            success: false,
            error: {
              name: 'AIServiceError',
              code: 'TEMPLATE_VALIDATION_ERROR',
              message: `Validation failed for placeholder '${placeholder.name}'`,
              retryable: false
            }
          };
        }
      }
    }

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
   * Validate a single value against placeholder rules
   * @param value Value to validate
   * @param placeholder Placeholder definition with validation rules
   * @returns Whether the value is valid
   */
  private validateValue(value: unknown, placeholder: PromptPlaceholder): boolean {
    if (!placeholder.validation) return true;

    const { min, max, minLength, maxLength, pattern, validator } = placeholder.validation;

    // Type validation
    if (typeof value !== placeholder.type && value !== undefined) {
      return false;
    }

    // Numeric validations
    if (placeholder.type === 'number' && typeof value === 'number') {
      if (min !== undefined && value < min) return false;
      if (max !== undefined && value > max) return false;
    }

    // String validations
    if (placeholder.type === 'string' && typeof value === 'string') {
      if (minLength !== undefined && value.length < minLength) return false;
      if (maxLength !== undefined && value.length > maxLength) return false;
      if (pattern && !new RegExp(pattern).test(value)) return false;
    }

    // Custom validation
    if (validator && !validator(value)) return false;

    return true;
  }

  /**
   * Substitute a value into a string representation
   * @param value Value to substitute
   * @param type Data type of the value
   * @returns String representation of the value
   */
  private substituteValue(value: unknown, type: string): string {
    if (value === undefined || value === null) {
      return '';
    }

    switch (type) {
      case 'string':
        return String(value);
      case 'number':
        return String(value);
      case 'boolean':
        return value ? 'true' : 'false';
      case 'object':
        return JSON.stringify(value);
      case 'array':
        return Array.isArray(value) ? value.join(', ') : String(value);
      default:
        return String(value);
    }
  }

  /**
   * Create a sample template for demonstration
   * @returns Sample template
   */
  createSampleTemplate(): PromptTemplate {
    return {
      id: 'sample-analysis',
      name: 'Data Analysis Assistant',
      description: 'Template for generating data analysis prompts',
      template: `You are a data analyst with expertise in {{domain}}. Please analyze the following data:

Data: {{data}}
Analysis Type: {{analysisType}}
Detail Level: {{detailLevel}}

Provide insights including:
1. Key findings
2. Trends and patterns
3. Recommendations

Output format: {{format}}`,
      placeholders: [
        {
          name: 'domain',
          description: 'Domain expertise area (e.g., finance, marketing, healthcare)',
          type: 'string',
          required: true,
          validation: {
            minLength: 2,
            maxLength: 50,
            pattern: '^[a-zA-Z\\s]+$'
          },
          examples: ['finance', 'marketing', 'healthcare']
        },
        {
          name: 'data',
          description: 'Data to be analyzed',
          type: 'string',
          required: true,
          validation: {
            minLength: 10,
            maxLength: 10000
          },
          examples: ['Sales figures, customer demographics, performance metrics']
        },
        {
          name: 'analysisType',
          description: 'Type of analysis to perform',
          type: 'string',
          required: true,
          validation: {
            pattern: '^(descriptive|predictive|diagnostic|prescriptive)$'
          },
          examples: ['descriptive', 'predictive', 'diagnostic']
        },
        {
          name: 'detailLevel',
          description: 'Level of detail for the analysis',
          type: 'string',
          required: false,
          defaultValue: 'standard',
          validation: {
            pattern: '^(concise|standard|detailed)$'
          },
          examples: ['concise', 'standard', 'detailed']
        },
        {
          name: 'format',
          description: 'Desired output format',
          type: 'string',
          required: false,
          defaultValue: 'structured',
          validation: {
            pattern: '^(markdown|json|structured|text)$'
          }
        }
      ],
      category: 'analysis',
      tags: ['data', 'analysis', 'business'],
      version: '1.0.0',
      examples: [
        {
          description: 'Financial data analysis',
          input: {
            domain: 'finance',
            data: 'Quarterly revenue: Q1 $1.2M, Q2 $1.5M, Q3 $1.8M, Q4 $2.1M',
            analysisType: 'descriptive',
            detailLevel: 'detailed',
            format: 'markdown'
          },
          expectedOutput: 'Comprehensive financial analysis with trends and insights'
        }
      ],
      metadata: {
        createdAt: new Date(),
        updatedAt: new Date(),
        author: 'AI Service',
        usageCount: 0
      }
    };
  }
}