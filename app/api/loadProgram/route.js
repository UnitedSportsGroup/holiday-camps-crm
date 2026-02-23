import { NextResponse } from 'next/server';
import { corsResponse, handleCorsOptions } from '@/lib/cors';
import { validateApiToken } from '@/lib/auth';
import { validateData } from '@/app/actions/dataValidator';
import { processRecords } from '@/app/actions/puppeteerController';
import { logger } from '@/lib/logger';

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function POST(request) {
  const startTime = Date.now();
  
  try {
    // 1. Authenticate
    const authResult = validateApiToken(request);
    if (!authResult.valid) {
      logger.warn('Authentication failed');
      return corsResponse({ error: authResult.error }, 401);
    }
    
    // 2. Parse JSON payload
    let data;
    try {
      data = await request.json();
    } catch {
      return corsResponse({ error: 'Invalid JSON payload' }, 400);
    }
    
    // 3. Validate structure
    if (!Array.isArray(data) || data.length === 0) {
      return corsResponse({ error: 'Payload must be a non-empty array' }, 400);
    }
    
    logger.info(`Received ${data.length} records for automation`);
    
    // 4. Validate data
    const validation = await validateData(data);
    
    if (validation.valid.length === 0) {
      return corsResponse({
        error: 'All records failed validation',
        validation_errors: validation.invalid
      }, 400);
    }
    
    // 5. Process with Puppeteer
    const results = await processRecords(validation.valid);
    
    // 6. Build response
    const duration = Date.now() - startTime;
    
    const response = {
      success: true,
      summary: {
        total_received: data.length,
        validated: validation.valid.length,
        validation_failed: validation.invalid.length,
        processed: results.successful.length,
        failed: results.failed.length,
        processing_time_ms: duration
      },
      results: {
        successful: results.successful,
        failed: results.failed,
        validation_errors: validation.invalid
      }
    };
    
    logger.info('Request completed', response.summary);
    
    return corsResponse(response, 200);
    
  } catch (error) {
    logger.error('Unexpected error', { error: error.message });
    return corsResponse({
      error: 'Internal server error',
      message: error.message
    }, 500);
  }
}

export async function GET() {
  return corsResponse({
    status: 'ok',
    endpoint: 'puppeteer-automation',
    timestamp: new Date().toISOString()
  });
}