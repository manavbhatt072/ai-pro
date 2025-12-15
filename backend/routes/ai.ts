/**
 * Example API Routes for AI Service Integration
 * 
 * This file demonstrates how to integrate the AI service with typical
 * backend API routes. These routes can be used as templates for actual
 * implementation in your application's API layer.
 */

import { NextRequest, NextResponse } from 'next/server';
import { AIService, quickAI, getAvailablePersonas } from '../src/ai';

// Example: Initialize AI service (in a real app, this would be done once)
const aiService = new AIService({
  defaults: {
    useMockData: true, // Set to false when integrating real AI
    enableLogging: true
  },
  googleAI: {
    useMockData: true
  }
});

/**
 * POST /api/ai/generate
 * Generate AI response with custom options
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      prompt, 
      type = 'text', 
      personaId = 'data-analyst',
      options = {} 
    } = body;

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    const generationOptions = {
      personaId,
      format: {
        responseType: type,
        verbosity: 'standard',
        includeMetadata: true,
        includeConfidence: true
      },
      performance: {
        timeoutMs: 30000,
        enableCache: true,
        enableFallback: true
      },
      ...options
    };

    let result;
    switch (type) {
      case 'steps':
        result = await aiService.generateSteps(prompt, generationOptions);
        break;
      case 'tables':
        result = await aiService.generateTables(prompt, generationOptions);
        break;
      case 'diagrams':
        result = await aiService.generateDiagrams(prompt, generationOptions);
        break;
      default:
        result = await aiService.generateText(prompt, generationOptions);
        break;
    }

    if (!result.success) {
      return NextResponse.json(
        { 
          error: result.error?.message || 'AI generation failed',
          code: result.error?.code,
          retryable: result.error?.retryable
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result.data,
      metrics: result.metrics
    });

  } catch (error) {
    console.error('AI generation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/ai/quick
 * Quick AI generation endpoint for simple use cases
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const prompt = searchParams.get('prompt');
    const type = searchParams.get('type') || 'text';
    const personaId = searchParams.get('persona') || 'data-analyst';

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt parameter is required' },
        { status: 400 }
      );
    }

    const result = await quickAI(prompt, type as 'text' | 'steps' | 'tables' | 'diagrams', personaId);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error?.message || 'AI generation failed' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result.data
    });

  } catch (error) {
    console.error('Quick AI error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/ai/personas
 * Get available personas
 */
export async function PUT() {
  try {
    const personas = await getAvailablePersonas();
    
    return NextResponse.json({
      success: true,
      data: personas.map(persona => ({
        id: persona.id,
        name: persona.name,
        description: persona.description,
        expertise: persona.expertise,
        communicationStyle: persona.communicationStyle
      }))
    });

  } catch (error) {
    console.error('Personas fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch personas' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/ai/stats
 * Get AI service statistics
 */
export async function PATCH() {
  try {
    const stats = aiService.getStatistics();
    
    return NextResponse.json({
      success: true,
      data: {
        totalInvocations: stats.totalInvocations,
        successRate: stats.successRate,
        averageProcessingTime: stats.averageProcessingTime,
        methodBreakdown: stats.methodBreakdown,
        componentStats: {
          promptTemplates: stats.componentStats.promptTemplates,
          personas: stats.componentStats.personas,
          rag: {
            totalDocuments: stats.componentStats.rag.totalDocuments,
            totalChunks: stats.componentStats.rag.totalChunks,
            averageRetrievalTime: stats.componentStats.rag.averageRetrievalTime
          }
        }
      }
    });

  } catch (error) {
    console.error('Stats fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch service statistics' },
      { status: 500 }
    );
  }
}