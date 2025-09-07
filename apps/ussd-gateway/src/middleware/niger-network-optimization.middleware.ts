/**
 * Niger Network Optimization Middleware for SahaCare USSD Gateway.
 * 
 * Optimizes responses for Niger's 2G network infrastructure with
 * compression, response time monitoring, and network-aware optimizations.
 */

import { Request, Response, NextFunction } from 'express';
import compression from 'compression';

/**
 * Niger network optimization middleware with 2G network adaptations.
 * 
 * Applies comprehensive optimizations for Niger's network infrastructure:
 * - Response compression for bandwidth efficiency
 * - Content length optimization for 2G networks  
 * - Timeout handling for unreliable connections
 * - Network quality detection and adaptation
 * 
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export function nigerNetworkOptimizationMiddleware(req: Request, res: Response, next: NextFunction): void {
  const startTime = Date.now();
  
  // Detect network quality from request headers and timing
  const networkQuality = detectNetworkQuality(req);
  
  // Apply network-specific optimizations
  applyNetworkOptimizations(req, res, networkQuality);
  
  // Set Niger-specific response headers
  res.setHeader('X-Niger-Network-Optimized', 'true');
  res.setHeader('X-Network-Quality', networkQuality);
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  
  // Monitor response time for Niger 2G networks (<2 seconds target)
  const originalSend = res.send;
  res.send = function(body: any): Response {
    const responseTime = Date.now() - startTime;
    
    // Optimize response based on network quality
    const optimizedBody = optimizeResponseForNetwork(body, networkQuality);
    
    // Log network performance metrics
    console.log('[NIGER_NETWORK_PERFORMANCE]', {
      responseTime: `${responseTime}ms`,
      networkQuality,
      responseSize: JSON.stringify(optimizedBody).length,
      compressed: res.get('Content-Encoding') === 'gzip',
      withinTarget: responseTime < 2000, // Niger 2G target
      timestamp: new Date().toISOString()
    });
    
    // Warning for slow responses on Niger networks
    if (responseTime > 2000) {
      console.warn('[NIGER_NETWORK_SLOW_RESPONSE]', {
        responseTime: `${responseTime}ms`,
        networkQuality,
        sessionId: req.body?.sessionId,
        route: req.route?.path
      });
    }
    
    return originalSend.call(this, optimizedBody);
  };
  
  next();
}

/**
 * Detects network quality from request characteristics.
 * 
 * @private
 * @param req - Express request object
 * @returns Network quality assessment
 */
function detectNetworkQuality(req: Request): 'good' | 'fair' | 'poor' {
  // Check for Niger mobile operator indicators in headers
  const userAgent = req.get('User-Agent') || '';
  const xForwardedFor = req.get('X-Forwarded-For') || '';
  
  // Simple network quality detection based on request patterns
  // In production, this would use more sophisticated metrics
  
  if (userAgent.includes('2G') || userAgent.includes('EDGE')) {
    return 'poor';
  }
  
  if (userAgent.includes('3G') || req.get('Connection') === 'close') {
    return 'fair';  
  }
  
  return 'good';
}

/**
 * Applies network-specific optimizations based on detected quality.
 * 
 * @private
 * @param req - Express request object
 * @param res - Express response object
 * @param networkQuality - Detected network quality
 */
function applyNetworkOptimizations(req: Request, res: Response, networkQuality: 'good' | 'fair' | 'poor'): void {
  switch (networkQuality) {
    case 'poor':
      // 2G network optimizations
      res.setHeader('X-Niger-2G-Optimized', 'true');
      res.timeout = 8000; // Extended timeout for 2G
      break;
      
    case 'fair':  
      // 3G network optimizations
      res.setHeader('X-Niger-3G-Optimized', 'true');
      res.timeout = 5000; // Moderate timeout
      break;
      
    case 'good':
      // 4G/WiFi optimizations  
      res.timeout = 3000; // Standard timeout
      break;
  }
}

/**
 * Optimizes response content for network conditions.
 * 
 * @private
 * @param body - Response body to optimize
 * @param networkQuality - Network quality level
 * @returns Optimized response body
 */
function optimizeResponseForNetwork(body: any, networkQuality: 'good' | 'fair' | 'poor'): any {
  if (typeof body !== 'object') {
    return body;
  }
  
  // Create optimized copy without modifying original
  const optimized = { ...body };
  
  switch (networkQuality) {
    case 'poor':
      // Aggressive optimization for 2G networks
      optimized.response = truncateUSSDMessage(optimized.response, 120); // Shorter messages
      delete optimized.metadata?.culturalOptimized; // Remove non-essential data
      delete optimized.metadata?.responseTime;
      break;
      
    case 'fair':
      // Moderate optimization for 3G networks  
      optimized.response = truncateUSSDMessage(optimized.response, 140);
      break;
      
    case 'good':
      // Full response for good networks
      break;
  }
  
  return optimized;
}

/**
 * Truncates USSD message to fit network constraints while preserving meaning.
 * 
 * @private
 * @param message - USSD message to truncate
 * @param maxLength - Maximum message length
 * @returns Truncated message
 */
function truncateUSSDMessage(message: string, maxLength: number): string {
  if (!message || message.length <= maxLength) {
    return message;
  }
  
  // Intelligent truncation preserving structure
  const lines = message.split('\n');
  let result = '';
  
  for (const line of lines) {
    if (result.length + line.length + 1 <= maxLength) {
      result += (result ? '\n' : '') + line;
    } else {
      // Add truncation indicator in appropriate language
      const remaining = maxLength - result.length - 4;
      if (remaining > 10) {
        result += (result ? '\n' : '') + line.substring(0, remaining) + '...';
      }
      break;
    }
  }
  
  return result || message.substring(0, maxLength - 3) + '...';
}

/**
 * Creates compression middleware for Niger networks.
 * 
 * @returns Express compression middleware configured for Niger
 */
export function createNigerCompressionMiddleware() {
  return compression({
    level: 6, // Balanced compression for mobile networks
    threshold: 500, // Compress responses > 500 bytes
    filter: (req, res) => {
      // Always compress USSD responses for bandwidth efficiency
      if (req.path.includes('/ussd')) {
        return true;
      }
      
      return compression.filter(req, res);
    }
  });
}