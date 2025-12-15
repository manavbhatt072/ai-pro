/**
 * Type definitions for AI service placeholders
 * 
 * This module contains TypeScript interfaces for:
 * - Persona definitions
 * - Structured response contracts
 * - Fallback handling
 * 
 * These interfaces define the contract for AI integration components
 * that will be implemented in future phases.
 */

/**
 * Represents a persona definition with configurable characteristics
 */
export interface PersonaDefinition {
  /** Unique identifier for the persona */
  id: string;
  
  /** Human-readable name for the persona */
  name: string;
  
  /** Detailed description of the persona's role and expertise */
  description: string;
  
  /** Core personality traits and characteristics */
  traits: string[];
  
  /** Areas of expertise and knowledge domains */
  expertise: string[];
  
  /** Preferred communication style and tone */
  communicationStyle: {
    tone: 'professional' | 'casual' | 'friendly' | 'technical';
    verbosity: 'concise' | 'detailed' | 'comprehensive';
    format: 'markdown' | 'plain' | 'structured';
  };
  
  /** Configuration parameters for this persona */
  parameters?: Record<string, unknown>;
  
  /** Metadata for tracking and management */
  metadata?: {
    version: string;
    createdAt: Date;
    updatedAt: Date;
    tags: string[];
  };
}

/**
 * Represents a structured response from AI services
 * Supports multiple output formats for different use cases
 */
export interface StructuredResponse {
  /** Unique identifier for this response */
  id: string;
  
  /** The main textual content of the response */
  text: string;
  
  /** Optional step-by-step instructions or process breakdown */
  steps?: ResponseStep[];
  
  /** Optional tabular data for structured information */
  tables?: ResponseTable[];
  
  /** Optional diagram specifications for visual representations */
  diagrams?: ResponseDiagram[];
  
  /** Metadata about the response generation */
  metadata: {
    /** Which persona generated this response */
    personaId: string;
    
    /** Timestamp when the response was generated */
    timestamp: Date;
    
    /** Model or service used for generation */
    model?: string;
    
    /** Processing time in milliseconds */
    processingTime?: number;
    
    /** Confidence score if available (0-1) */
    confidence?: number;
    
    /** Usage statistics */
    usage?: {
      promptTokens?: number;
      completionTokens?: number;
      totalTokens?: number;
    };
  };
}

/**
 * Represents a single step in a process or instruction set
 */
export interface ResponseStep {
  /** Sequential step number */
  stepNumber: number;
  
  /** Title or brief description of the step */
  title: string;
  
  /** Detailed description of what to do in this step */
  description: string;
  
  /** Optional action items or specific tasks */
  actions?: string[];
  
  /** Optional warnings or important notes */
  warnings?: string[];
  
  /** Optional estimated time for this step */
  estimatedTime?: string;
}

/**
 * Represents tabular data in the response
 */
export interface ResponseTable {
  /** Title or caption for the table */
  title: string;
  
  /** Array of column definitions */
  columns: TableColumn[];
  
  /** Array of data rows */
  rows: TableRow[];
  
  /** Optional formatting or styling hints */
  formatting?: {
    align?: ('left' | 'center' | 'right')[];
    emphasis?: ('bold' | 'italic')[][];
  };
}

/**
 * Defines a column in a response table
 */
export interface TableColumn {
  /** Column header text */
  header: string;
  
  /** Data type for this column */
  type: 'string' | 'number' | 'boolean' | 'date' | 'currency';
  
  /** Optional formatting specification */
  format?: string;
}

/**
 * Represents a single row in a response table
 */
export interface TableRow {
  /** Cell values corresponding to table columns */
  cells: (string | number | boolean | Date)[];
  
  /** Optional row-level metadata */
  metadata?: {
    /** Row type or category */
    type?: string;
    
    /** Whether this row should be highlighted */
    highlighted?: boolean;
    
    /** Additional styling or formatting */
    style?: Record<string, unknown>;
  };
}

/**
 * Represents a diagram specification for visual representation
 */
export interface ResponseDiagram {
  /** Unique identifier for this diagram */
  id: string;
  
  /** Title or description of the diagram */
  title: string;
  
  /** Type of diagram to generate */
  type: 'flowchart' | 'sequence' | 'class' | 'entity-relationship' | 'mind-map' | 'custom';
  
  /** Diagram data in a structured format */
  data: DiagramData;
  
  /** Optional styling and layout preferences */
  styling?: {
    theme?: 'default' | 'dark' | 'minimal' | 'colorful';
    layout?: 'top-down' | 'left-right' | 'circular' | 'force-directed';
    colors?: string[];
  };
  
  /** Optional diagram dimensions or constraints */
  constraints?: {
    maxWidth?: number;
    maxHeight?: number;
    aspectRatio?: number;
  };
}

/**
 * Structured data for diagram generation
 */
export interface DiagramData {
  /** Array of nodes or elements in the diagram */
  nodes?: DiagramNode[];
  
  /** Array of connections or relationships */
  edges?: DiagramEdge[];
  
  /** Additional diagram-specific data */
  metadata?: Record<string, unknown>;
}

/**
 * Represents a node or element in a diagram
 */
export interface DiagramNode {
  /** Unique identifier for the node */
  id: string;
  
  /** Display label for the node */
  label: string;
  
  /** Node type for styling and behavior */
  type?: string;
  
  /** Optional position coordinates */
  position?: { x: number; y: number };
  
  /** Node styling options */
  styling?: {
    shape?: 'rectangle' | 'circle' | 'diamond' | 'hexagon';
    color?: string;
    size?: { width: number; height: number };
    border?: boolean;
  };
  
  /** Additional node metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Represents a connection or relationship between diagram elements
 */
export interface DiagramEdge {
  /** Unique identifier for the edge */
  id: string;
  
  /** Source node identifier */
  source: string;
  
  /** Target node identifier */
  target: string;
  
  /** Label for the relationship */
  label?: string;
  
  /** Type of relationship for styling */
  type?: 'default' | 'causes' | 'depends-on' | 'includes' | 'excludes';
  
  /** Edge styling options */
  styling?: {
    lineStyle?: 'solid' | 'dashed' | 'dotted';
    color?: string;
    thickness?: number;
    arrowHead?: boolean;
  };
}

/**
 * Configuration for fallback handling strategies
 */
export interface FallbackConfig {
  /** Whether to enable fallback mechanisms */
  enabled: boolean;
  
  /** Maximum number of fallback attempts */
  maxAttempts: number;
  
  /** Timeout for each AI request in milliseconds */
  timeoutMs: number;
  
  /** Strategy for selecting fallbacks */
  strategy: 'sequential' | 'parallel' | 'intelligent';
  
  /** Available fallback services in order of preference */
  fallbacks: FallbackService[];
  
  /** Conditions that trigger fallback activation */
  triggers: {
    /** Trigger on specific HTTP status codes */
    statusCodes?: number[];
    
    /** Trigger on specific error types */
    errorTypes?: string[];
    
    /** Trigger on timeout */
    timeout: boolean;
    
    /** Trigger on low confidence scores */
    lowConfidence?: number;
    
    /** Custom trigger conditions */
    custom?: (error: Error) => boolean;
  };
  
  /** Default fallback response when all options are exhausted */
  defaultResponse?: StructuredResponse;
}

/**
 * Represents a fallback service option
 */
export interface FallbackService {
  /** Service identifier */
  id: string;
  
  /** Human-readable service name */
  name: string;
  
  /** Service type and configuration */
  type: 'mock' | 'cached' | 'alternative-ai' | 'rule-based';
  
  /** Service-specific configuration */
  config?: Record<string, unknown>;
  
  /** Priority for service selection (lower number = higher priority) */
  priority: number;
  
  /** Whether this service is enabled */
  enabled: boolean;
  
  /** Estimated response time for this service */
  estimatedResponseTime?: number;
  
  /** Success rate or reliability score */
  reliability?: number;
}

/**
 * Configuration for prompt template management
 */
export interface PromptTemplate {
  /** Unique identifier for the template */
  id: string;
  
  /** Template name */
  name: string;
  
  /** Template description */
  description: string;
  
  /** The actual prompt template with placeholders */
  template: string;
  
  /** Array of placeholder definitions */
  placeholders: PromptPlaceholder[];
  
  /** Template category for organization */
  category: string;
  
  /** Tags for searching and filtering */
  tags: string[];
  
  /** Template version for version control */
  version: string;
  
  /** Usage examples and documentation */
  examples?: PromptExample[];
  
  /** Template metadata */
  metadata: {
    createdAt: Date;
    updatedAt: Date;
    author: string;
    usageCount: number;
  };
}

/**
 * Defines a placeholder in a prompt template
 */
export interface PromptPlaceholder {
  /** Placeholder identifier */
  name: string;
  
  /** Description of what this placeholder represents */
  description: string;
  
  /** Data type expected for this placeholder */
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  
  /** Whether this placeholder is required */
  required: boolean;
  
  /** Default value if not provided */
  defaultValue?: unknown;
  
  /** Validation rules for the placeholder value */
  validation?: {
    /** Minimum/maximum values for numbers */
    min?: number;
    max?: number;
    
    /** String length constraints */
    minLength?: number;
    maxLength?: number;
    
    /** Regex pattern for string validation */
    pattern?: string;
    
    /** Custom validation function */
    validator?: (value: unknown) => boolean;
  };
  
  /** Example values for documentation */
  examples?: unknown[];
}

/**
 * Example usage of a prompt template
 */
export interface PromptExample {
  /** Description of what this example demonstrates */
  description: string;
  
  /** Input values for the example */
  input: Record<string, unknown>;
  
  /** Expected or sample output */
  expectedOutput?: string;
  
  /** Notes about this example */
  notes?: string;
}

/**
 * Options for generating responses from AI services
 */
export interface GenerationOptions {
  /** Which persona to use for generation */
  personaId: string;
  
  /** Prompt template to use */
  promptTemplateId?: string;
  
  /** Custom prompt if no template is used */
  customPrompt?: string;
  
  /** Placeholder values for template substitution */
  templateVariables?: Record<string, unknown>;
  
  /** Response format preferences */
  format: {
    /** Desired response format */
    responseType: 'text' | 'steps' | 'tables' | 'diagrams' | 'mixed';
    
    /** Output verbosity level */
    verbosity: 'concise' | 'standard' | 'detailed';
    
    /** Whether to include metadata in response */
    includeMetadata: boolean;
    
    /** Whether to include confidence scores */
    includeConfidence: boolean;
  };
  
  /** Performance and reliability settings */
  performance: {
    /** Maximum processing time */
    timeoutMs: number;
    
    /** Whether to use caching */
    enableCache: boolean;
    
    /** Whether to enable fallback mechanisms */
    enableFallback: boolean;
    
    /** Minimum confidence threshold */
    minConfidence?: number;
  };
  
  /** Debug and logging options */
  debug?: {
    /** Whether to enable verbose logging */
    verbose: boolean;
    
    /** Whether to log prompt content */
    logPrompts: boolean;
    
    /** Whether to log response content */
    logResponses: boolean;
    
    /** Custom metadata to include in logs */
    metadata?: Record<string, unknown>;
  };
}

/**
 * Base interface for all AI service errors
 */
export interface AIServiceError extends Error {
  /** Unique error identifier */
  code: string;
  
  /** HTTP status code if applicable */
  statusCode?: number;
  
  /** Service or component that generated the error */
  service?: string;
  
  /** Additional context about the error */
  context?: Record<string, unknown>;
  
  /** Whether this error can be retried */
  retryable: boolean;
  
  /** Suggested recovery actions */
  suggestions?: string[];
}

/**
 * Represents the result of an AI operation
 */
export interface AIResult<T = unknown> {
  /** Whether the operation was successful */
  success: boolean;
  
  /** The result data if successful */
  data?: T;
  
  /** Error information if the operation failed */
  error?: AIServiceError;
  
  /** Performance metrics */
  metrics?: {
    /** Processing time in milliseconds */
    processingTime: number;
    
    /** Timestamp when the operation started */
    startedAt: Date;
    
    /** Timestamp when the operation completed */
    completedAt: Date;
    
    /** Memory usage if available */
    memoryUsage?: number;
    
    /** API usage statistics */
    usage?: {
      promptTokens: number;
      completionTokens: number;
      totalTokens: number;
      cost?: number;
    };
  };
  
  /** Additional metadata about the operation */
  metadata?: Record<string, unknown>;
}