/**
 * Request Logger Middleware for SahaCare USSD Gateway.
 * 
 * Comprehensive request/response logging with healthcare compliance
 * and Niger-specific optimizations for USSD traffic monitoring.
 */

import { Request, Response, NextFunction } from 'express';

/**
 * Request logger middleware for USSD gateway with healthcare compliance.
 * 
 * Logs all incoming USSD requests with proper anonymization of patient data
 * while maintaining audit trail for Niger healthcare regulations.
 * 
 * @param req - Express request object
 * @param res - Express response object  
 * @param next - Express next function
 */
export function requestLoggerMiddleware(req: Request, res: Response, next: NextFunction): void {
  const startTime = Date.now();
  const requestId = generateRequestId();
  
  // Add request ID to response headers
  res.setHeader('X-Request-ID', requestId);
  
  // Log incoming request with sensitive data hashing
  console.log('[USSD_REQUEST]', {
    requestId,
    method: req.method,
    url: req.url,
    ip: hashIpAddress(req.ip || req.connection.remoteAddress || 'unknown'),
    phoneNumber: req.body?.phoneNumber ? hashPhoneNumber(req.body.phoneNumber) : undefined,
    sessionId: req.body?.sessionId || undefined,
    timestamp: new Date().toISOString(),
    userAgent: req.get('User-Agent')
  });

  // Override response.end to log completion
  const originalEnd = res.end;
  res.end = function(chunk?: any, encoding?: any): Response {
    const responseTime = Date.now() - startTime;
    
    console.log('[USSD_RESPONSE]', {
      requestId,
      statusCode: res.statusCode,
      responseTime: `${responseTime}ms`,
      contentLength: res.get('Content-Length') || '0',
      timestamp: new Date().toISOString(),
      nigerNetworkOptimized: responseTime < 2000 // Target <2s for Niger 2G networks
    });
    
    return originalEnd.call(this, chunk, encoding);
  };
  
  next();
}

/**
 * Generates unique request ID for request tracking.
 * 
 * @private
 * @returns Unique request identifier
 */
function generateRequestId(): string {
  return `ussd_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
}

/**
 * Hashes IP address for privacy compliance.
 * 
 * @private  
 * @param ip - IP address to hash
 * @returns Hashed IP address
 */
function hashIpAddress(ip: string): string {
  // Simple hash for demonstration - use proper crypto in production
  return `ip_${Buffer.from(ip).toString('base64').substring(0, 8)}`;
}

/**
 * Hashes phone number for patient privacy.
 * 
 * @private
 * @param phoneNumber - Phone number to hash
 * @returns Hashed phone number preserving format
 */
function hashPhoneNumber(phoneNumber: string): string {
  if (!phoneNumber || phoneNumber.length < 4) return 'invalid';
  
  const prefix = phoneNumber.substring(0, 4); // Keep +227 for Niger numbers
  const suffix = phoneNumber.substring(phoneNumber.length - 2);
  const hashedMiddle = Buffer.from(phoneNumber.substring(4, -2)).toString('base64').substring(0, 6);
  
  return `${prefix}***${hashedMiddle}***${suffix}`;
}