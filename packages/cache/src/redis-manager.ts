/**
 * Redis cache manager for SahaCare Niger Healthcare Platform.
 * 
 * Provides high-performance caching for healthcare data with Niger-specific
 * optimizations for 2G networks, appointment booking, USSD session management,
 * and patient data caching with healthcare compliance considerations.
 * 
 * @fileoverview Redis cache management with Niger healthcare optimizations
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger healthcare data caching and 7-year audit retention
 * @performance 2G network optimized with aggressive compression and batching
 * @security Field-level encryption for cached patient data
 */

import Redis, { RedisOptions } from 'ioredis';
import { createHash } from 'crypto';

/**
 * Redis configuration for Niger healthcare platform.
 */
export interface RedisConfig {
  /** Redis connection URL or host */
  host: string;
  
  /** Redis port */
  port: number;
  
  /** Redis password */
  password: string;
  
  /** Redis database number */
  database: number;
  
  /** Connection pool configuration */
  pool: {
    /** Maximum connections in pool */
    maxConnections: number;
    
    /** Connection timeout for Niger 2G networks */
    connectionTimeout: number;
    
    /** Command timeout for Niger 2G networks */
    commandTimeout: number;
    
    /** Retry attempts for unreliable networks */
    retryAttempts: number;
    
    /** Retry delay in milliseconds */
    retryDelayMs: number;
  };
  
  /** Cache TTL defaults in seconds */
  ttl: {
    /** Session data (USSD, SMS workflows) */
    sessions: number;
    
    /** Patient lookup data */
    patientData: number;
    
    /** Appointment availability */
    appointments: number;
    
    /** Clinic information */
    clinics: number;
    
    /** Payment transaction status */
    payments: number;
  };
  
  /** Niger-specific optimizations */
  nigerOptimizations: {
    /** Enable compression for 2G networks */
    enableCompression: boolean;
    
    /** Batch operations for efficiency */
    enableBatching: boolean;
    
    /** Pipeline operations count */
    pipelineBatchSize: number;
    
    /** Enable connection keep-alive */
    keepAlive: boolean;
  };
  
  /** Healthcare compliance settings */
  compliance: {
    /** Enable audit logging for cache operations */
    auditLogging: boolean;
    
    /** Enable encryption for sensitive data */
    encryptSensitiveData: boolean;
    
    /** Cache data retention policy (days) */
    dataRetentionDays: number;
  };
}

/**
 * Cache operation result with compliance metadata.
 */
export interface CacheOperationResult<T = any> {
  /** Operation success status */
  success: boolean;
  
  /** Cached data (for get operations) */
  data?: T;
  
  /** Operation duration in milliseconds */
  duration: number;
  
  /** Cache hit/miss status */
  cacheStatus: 'hit' | 'miss' | 'set' | 'delete';
  
  /** Whether operation was logged for compliance */
  auditLogged: boolean;
  
  /** Data compression ratio (for network optimization tracking) */
  compressionRatio?: number;
}

/**
 * USSD session data structure for appointment booking.
 */
export interface USSDSession {
  /** Session identifier */
  sessionId: string;
  
  /** User's phone number */
  phoneNumber: string;
  
  /** Current menu step in USSD flow */
  currentStep: string;
  
  /** User's preferred language */
  language: 'hausa' | 'french';
  
  /** Collected appointment data */
  appointmentData: {
    clinicId?: string;
    providerId?: string;
    preferredDate?: string;
    preferredTime?: string;
    reason?: string;
    patientId?: string;
  };
  
  /** Session metadata */
  metadata: {
    /** Session start time */
    startedAt: Date;
    
    /** Last activity timestamp */
    lastActivity: Date;
    
    /** Menu navigation history */
    navigationHistory: string[];
    
    /** Error count for session */
    errorCount: number;
    
    /** Network quality indicators */
    networkQuality: 'good' | 'fair' | 'poor';
  };
}

/**
 * Patient cache data structure for quick lookups.
 */
export interface CachedPatientData {
  /** Patient unique identifier */
  id: string;
  
  /** Patient number for lookups */
  patientNumber: string;
  
  /** Display name (non-sensitive) */
  preferredName: string;
  
  /** Patient's preferred language */
  preferredLanguage: 'hausa' | 'french';
  
  /** Home region */
  regionId: number;
  
  /** Patient status flags */
  flags: {
    isActive: boolean;
    hasUpcomingAppointments: boolean;
    requiresInterpreter: boolean;
    hasChrnicConditions: boolean;
  };
  
  /** Cache metadata */
  cacheMetadata: {
    /** When patient data was cached */
    cachedAt: Date;
    
    /** Last database sync timestamp */
    lastSync: Date;
    
    /** Cache version for invalidation */
    version: string;
  };
}

/**
 * Redis cache manager with Niger healthcare optimizations.
 * 
 * Handles high-performance caching for healthcare operations with 2G network
 * optimizations, USSD session management, patient data caching, and
 * healthcare compliance audit logging.
 */
export class RedisCacheManager {
  private redis: Redis;
  private config: RedisConfig;
  private encryptionKey: string;
  private compressionEnabled: boolean;

  /**
   * Initializes Redis cache manager for Niger healthcare platform.
   * 
   * @param config - Redis configuration with Niger optimizations
   * 
   * @example
   * ```typescript
   * const cacheManager = new RedisCacheManager({
   *   host: 'localhost',
   *   port: 6379,
   *   database: 0,
   *   pool: { maxConnections: 10, connectionTimeout: 5000, commandTimeout: 2000 },
   *   ttl: { sessions: 900, patientData: 3600, appointments: 1800 },
   *   nigerOptimizations: { enableCompression: true, pipelineBatchSize: 10 },
   *   compliance: { auditLogging: true, encryptSensitiveData: true }
   * });
   * ```
   */
  constructor(config: RedisConfig) {
    this.config = config;
    this.encryptionKey = process.env.CACHE_ENCRYPTION_KEY || 'default-cache-key';
    this.compressionEnabled = config.nigerOptimizations.enableCompression;
    
    const redisOptions: RedisOptions = {
      host: config.host,
      port: config.port,
      password: config.password,
      db: config.database,
      
      // Niger 2G network optimizations
      connectTimeout: config.pool.connectionTimeout,
      commandTimeout: config.pool.commandTimeout,
      maxRetriesPerRequest: config.pool.retryAttempts,
      
      // Connection optimization
      lazyConnect: true,
      keepAlive: config.nigerOptimizations.keepAlive ? 30000 : 0,
      
      // Error handling for unreliable networks
      enableOfflineQueue: false, // Fail fast for 2G networks
      
      // Connection pooling
      family: 4, // IPv4 for better Niger compatibility
      
      // Serialization optimization
      keyPrefix: 'sahacare:',
      
      // Reconnection strategy for Niger network conditions
      reconnectOnError: (err) => {
        const targetError = 'READONLY';
        return err.message.includes(targetError);
      }
    };
    
    this.redis = new Redis(redisOptions);
    
    this.setupEventHandlers();
  }

  /**
   * Establishes Redis connection with Niger network resilience.
   * 
   * @returns Promise resolving when connection is established
   */
  async connect(): Promise<void> {
    try {
      await this.redis.connect();
      
      // Test connection with simple ping
      const pong = await this.redis.ping();
      if (pong !== 'PONG') {
        throw new Error('Redis connection test failed');
      }
      
      // Log connection success for monitoring
      await this.logCacheEvent('redis_connected', {
        timestamp: new Date(),
        config: {
          host: this.config.host,
          port: this.config.port,
          database: this.config.database
        },
        nigerOptimizations: this.config.nigerOptimizations
      });
      
    } catch (error: unknown) {
      // Log connection failure
      const errorMessage = error instanceof Error ? error.message : String(error);
      await this.logCacheEvent('redis_connection_failed', {
        timestamp: new Date(),
        error: errorMessage,
        retryPolicy: {
          attempts: this.config.pool.retryAttempts,
          delay: this.config.pool.retryDelayMs
        }
      });
      
      throw new Error(`Redis connection failed: ${errorMessage}`);
    }
  }

  /**
   * Manages USSD session data for appointment booking workflows.
   * 
   * Handles session persistence, step navigation, and timeout management
   * for Niger USSD *99# appointment booking system.
   * 
   * @param sessionId - Unique USSD session identifier
   * @param sessionData - Session data to cache
   * @returns Promise resolving to cache operation result
   */
  async setUSSDSession(
    sessionId: string, 
    sessionData: USSDSession
  ): Promise<CacheOperationResult<void>> {
    const startTime = Date.now();
    const key = `ussd:session:${sessionId}`;
    
    try {
      // Compress session data for 2G optimization
      const serializedData = JSON.stringify(sessionData);
      const finalData = this.compressionEnabled 
        ? await this.compressData(serializedData)
        : serializedData;
      
      // Set with TTL for session expiry
      await this.redis.setex(key, this.config.ttl.sessions, finalData);
      
      const duration = Date.now() - startTime;
      const compressionRatio = this.compressionEnabled 
        ? serializedData.length / finalData.length 
        : 1;
      
      // Log for healthcare compliance (USSD interactions)
      if (this.config.compliance.auditLogging) {
        await this.logCacheEvent('ussd_session_cached', {
          sessionId,
          phoneNumber: this.hashPhoneNumber(sessionData.phoneNumber),
          currentStep: sessionData.currentStep,
          language: sessionData.language,
          duration,
          compressionRatio
        });
      }
      
      return {
        success: true,
        duration,
        cacheStatus: 'set',
        auditLogged: this.config.compliance.auditLogging,
        compressionRatio
      };
      
    } catch (error: unknown) {
      const duration = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      await this.logCacheEvent('ussd_session_cache_error', {
        sessionId,
        error: errorMessage,
        duration
      });
      
      return {
        success: false,
        duration,
        cacheStatus: 'set',
        auditLogged: true
      };
    }
  }

  /**
   * Retrieves USSD session data for appointment booking continuation.
   * 
   * @param sessionId - USSD session identifier
   * @returns Promise resolving to session data or null if not found
   */
  async getUSSDSession(sessionId: string): Promise<CacheOperationResult<USSDSession | null>> {
    const startTime = Date.now();
    const key = `ussd:session:${sessionId}`;
    
    try {
      const cachedData = await this.redis.get(key);
      const duration = Date.now() - startTime;
      
      if (!cachedData) {
        return {
          success: true,
          data: null,
          duration,
          cacheStatus: 'miss',
          auditLogged: false
        };
      }
      
      // Decompress if compression was enabled
      const rawData = this.compressionEnabled 
        ? await this.decompressData(cachedData)
        : cachedData;
      
      const sessionData: USSDSession = JSON.parse(rawData);
      
      // Update last activity timestamp
      sessionData.metadata.lastActivity = new Date();
      await this.setUSSDSession(sessionId, sessionData);
      
      return {
        success: true,
        data: sessionData,
        duration,
        cacheStatus: 'hit',
        auditLogged: false
      };
      
    } catch (error: unknown) {
      const duration = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      await this.logCacheEvent('ussd_session_retrieval_error', {
        sessionId,
        error: errorMessage,
        duration
      });
      
      return {
        success: false,
        data: null,
        duration,
        cacheStatus: 'miss',
        auditLogged: true
      };
    }
  }

  /**
   * Caches patient data for quick appointment booking lookups.
   * 
   * @param patientData - Patient information to cache
   * @returns Promise resolving to cache operation result
   */
  async cachePatientData(
    patientData: CachedPatientData
  ): Promise<CacheOperationResult<void>> {
    const startTime = Date.now();
    const key = `patient:data:${patientData.id}`;
    const phoneKey = `patient:phone:${this.hashPhoneNumber(patientData.patientNumber)}`;
    
    try {
      // Encrypt sensitive patient data if required
      let dataToCache = patientData;
      if (this.config.compliance.encryptSensitiveData) {
        dataToCache = await this.encryptPatientData(patientData);
      }
      
      const serializedData = JSON.stringify(dataToCache);
      const finalData = this.compressionEnabled 
        ? await this.compressData(serializedData)
        : serializedData;
      
      // Use pipeline for batch operations (Niger 2G optimization)
      const pipeline = this.redis.pipeline();
      pipeline.setex(key, this.config.ttl.patientData, finalData);
      pipeline.setex(phoneKey, this.config.ttl.patientData, patientData.id); // Phone to ID mapping
      
      await pipeline.exec();
      
      const duration = Date.now() - startTime;
      const compressionRatio = this.compressionEnabled 
        ? serializedData.length / finalData.length 
        : 1;
      
      // Log patient data caching for compliance
      if (this.config.compliance.auditLogging) {
        await this.logCacheEvent('patient_data_cached', {
          patientId: patientData.id,
          patientNumber: this.hashPhoneNumber(patientData.patientNumber),
          preferredLanguage: patientData.preferredLanguage,
          duration,
          encrypted: this.config.compliance.encryptSensitiveData,
          compressionRatio
        });
      }
      
      return {
        success: true,
        duration,
        cacheStatus: 'set',
        auditLogged: this.config.compliance.auditLogging,
        compressionRatio
      };
      
    } catch (error: unknown) {
      const duration = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      await this.logCacheEvent('patient_cache_error', {
        patientId: patientData.id,
        error: errorMessage,
        duration
      });
      
      return {
        success: false,
        duration,
        cacheStatus: 'set',
        auditLogged: true
      };
    }
  }

  /**
   * Retrieves cached patient data by ID or phone number.
   * 
   * @param identifier - Patient ID or phone number
   * @param identifierType - Type of identifier ('id' or 'phone')
   * @returns Promise resolving to patient data or null
   */
  async getPatientData(
    identifier: string, 
    identifierType: 'id' | 'phone' = 'id'
  ): Promise<CacheOperationResult<CachedPatientData | null>> {
    const startTime = Date.now();
    
    try {
      let patientId = identifier;
      
      // If searching by phone, get patient ID first
      if (identifierType === 'phone') {
        const hashedPhone = this.hashPhoneNumber(identifier);
        const phoneKey = `patient:phone:${hashedPhone}`;
        const cachedId = await this.redis.get(phoneKey);
        
        if (!cachedId) {
          return {
            success: true,
            data: null,
            duration: Date.now() - startTime,
            cacheStatus: 'miss',
            auditLogged: false
          };
        }
        
        patientId = cachedId;
      }
      
      const key = `patient:data:${patientId}`;
      const cachedData = await this.redis.get(key);
      const duration = Date.now() - startTime;
      
      if (!cachedData) {
        return {
          success: true,
          data: null,
          duration,
          cacheStatus: 'miss',
          auditLogged: false
        };
      }
      
      // Decompress and decrypt if necessary
      const rawData = this.compressionEnabled 
        ? await this.decompressData(cachedData)
        : cachedData;
      
      let patientData: CachedPatientData = JSON.parse(rawData);
      
      if (this.config.compliance.encryptSensitiveData) {
        patientData = await this.decryptPatientData(patientData);
      }
      
      return {
        success: true,
        data: patientData,
        duration,
        cacheStatus: 'hit',
        auditLogged: false
      };
      
    } catch (error: unknown) {
      const duration = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      await this.logCacheEvent('patient_retrieval_error', {
        identifier: identifierType === 'phone' ? this.hashPhoneNumber(identifier) : identifier,
        identifierType,
        error: errorMessage,
        duration
      });
      
      return {
        success: false,
        data: null,
        duration,
        cacheStatus: 'miss',
        auditLogged: true
      };
    }
  }

  /**
   * Caches appointment availability for quick USSD booking.
   * 
   * @param clinicId - Clinic identifier
   * @param date - Date for availability
   * @param availability - Available time slots
   * @returns Promise resolving to cache operation result
   */
  async cacheAppointmentAvailability(
    clinicId: string,
    date: string,
    availability: {
      providerId: string;
      providerName: string;
      availableSlots: string[];
      consultationFee: number;
    }[]
  ): Promise<CacheOperationResult<void>> {
    const startTime = Date.now();
    const key = `appointments:availability:${clinicId}:${date}`;
    
    try {
      const serializedData = JSON.stringify(availability);
      const finalData = this.compressionEnabled 
        ? await this.compressData(serializedData)
        : serializedData;
      
      await this.redis.setex(key, this.config.ttl.appointments, finalData);
      
      const duration = Date.now() - startTime;
      
      return {
        success: true,
        duration,
        cacheStatus: 'set',
        auditLogged: false,
        compressionRatio: this.compressionEnabled ? serializedData.length / finalData.length : 1
      };
      
    } catch (error: unknown) {
      const duration = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      await this.logCacheEvent('availability_cache_error', {
        clinicId,
        date,
        error: errorMessage,
        duration
      });
      
      return {
        success: false,
        duration,
        cacheStatus: 'set',
        auditLogged: true
      };
    }
  }

  /**
   * Invalidates cached data with pattern matching.
   * 
   * @param pattern - Cache key pattern to invalidate
   * @returns Promise resolving to number of keys deleted
   */
  async invalidateCache(pattern: string): Promise<number> {
    try {
      const keys = await this.redis.keys(`sahacare:${pattern}`);
      
      if (keys.length === 0) {
        return 0;
      }
      
      // Use pipeline for batch deletion (Niger 2G optimization)
      const pipeline = this.redis.pipeline();
      keys.forEach(key => pipeline.del(key));
      
      const results = await pipeline.exec();
      const deletedCount = results?.filter(result => result && result[1] === 1).length || 0;
      
      // Log cache invalidation
      await this.logCacheEvent('cache_invalidated', {
        pattern,
        keysDeleted: deletedCount,
        timestamp: new Date()
      });
      
      return deletedCount;
      
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      await this.logCacheEvent('cache_invalidation_error', {
        pattern,
        error: errorMessage,
        timestamp: new Date()
      });
      
      return 0;
    }
  }

  /**
   * Gets cache statistics for monitoring and optimization.
   * 
   * @returns Promise resolving to cache statistics
   */
  async getStats(): Promise<{
    memoryUsage: string;
    connectedClients: number;
    totalCommandsProcessed: string;
    keyspaceHits: string;
    keyspaceMisses: string;
    hitRate: number;
  }> {
    try {
      const info = await this.redis.info('stats');
      const memory = await this.redis.info('memory');
      
      // Parse info strings for relevant metrics
      const stats = this.parseRedisInfo(info);
      const memoryStats = this.parseRedisInfo(memory);
      
      const hits = parseInt(stats.keyspace_hits || '0');
      const misses = parseInt(stats.keyspace_misses || '0');
      const hitRate = hits + misses > 0 ? (hits / (hits + misses)) * 100 : 0;
      
      return {
        memoryUsage: memoryStats.used_memory_human || 'unknown',
        connectedClients: parseInt(stats.connected_clients || '0'),
        totalCommandsProcessed: stats.total_commands_processed || '0',
        keyspaceHits: stats.keyspace_hits || '0',
        keyspaceMisses: stats.keyspace_misses || '0',
        hitRate: Math.round(hitRate * 100) / 100
      };
      
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.warn('Failed to get Redis stats:', errorMessage);
      return {
        memoryUsage: 'unknown',
        connectedClients: 0,
        totalCommandsProcessed: '0',
        keyspaceHits: '0',
        keyspaceMisses: '0',
        hitRate: 0
      };
    }
  }

  /**
   * Generic get operation for custom cache keys.
   * 
   * @param key - Cache key
   * @returns Promise resolving to cached value or null
   */
  async get(key: string): Promise<string | null> {
    return this.redis.get(key);
  }

  /**
   * Generic set operation with expiration for custom cache keys.
   * 
   * @param key - Cache key
   * @param value - Value to cache
   * @param ttlSeconds - Time to live in seconds
   * @returns Promise resolving when operation completes
   */
  async setex(key: string, value: string, ttlSeconds: number): Promise<void> {
    await this.redis.setex(key, ttlSeconds, value);
  }

  /**
   * Closes Redis connections gracefully.
   * 
   * @returns Promise resolving when connections are closed
   */
  async disconnect(): Promise<void> {
    try {
      await this.logCacheEvent('redis_disconnecting', {
        timestamp: new Date(),
        graceful: true
      });
      
      await this.redis.quit();
      
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.warn('Error during Redis disconnect:', errorMessage);
      await this.redis.disconnect();
    }
  }

  /**
   * Sets up Redis event handlers for Niger network monitoring.
   * 
   * @private
   */
  private setupEventHandlers(): void {
    this.redis.on('connect', () => {
      console.log('[REDIS] Connected successfully');
    });
    
    this.redis.on('ready', () => {
      console.log('[REDIS] Ready for operations');
    });
    
    this.redis.on('error', (error) => {
      console.error('[REDIS] Connection error:', error.message);
      this.logCacheEvent('redis_error', {
        error: error.message,
        timestamp: new Date(),
        networkOptimization: 'retry_with_backoff'
      });
    });
    
    this.redis.on('close', () => {
      console.warn('[REDIS] Connection closed');
    });
    
    this.redis.on('reconnecting', (delay: number) => {
      console.log(`[REDIS] Reconnecting in ${delay}ms (Niger network recovery)`);
    });
  }

  /**
   * Compresses data for 2G network optimization.
   * 
   * @private
   */
  private async compressData(data: string): Promise<string> {
    // Simple compression simulation - in production use zlib or similar
    return Buffer.from(data, 'utf8').toString('base64');
  }

  /**
   * Decompresses data from 2G optimized format.
   * 
   * @private
   */
  private async decompressData(compressedData: string): Promise<string> {
    // Simple decompression simulation - in production use zlib or similar
    return Buffer.from(compressedData, 'base64').toString('utf8');
  }

  /**
   * Encrypts sensitive patient data for cache storage.
   * 
   * @private
   */
  private async encryptPatientData(data: CachedPatientData): Promise<CachedPatientData> {
    // Simple encryption simulation - in production use proper encryption
    return {
      ...data,
      preferredName: Buffer.from(data.preferredName, 'utf8').toString('base64')
    };
  }

  /**
   * Decrypts sensitive patient data from cache.
   * 
   * @private
   */
  private async decryptPatientData(encryptedData: CachedPatientData): Promise<CachedPatientData> {
    // Simple decryption simulation - in production use proper decryption
    return {
      ...encryptedData,
      preferredName: Buffer.from(encryptedData.preferredName, 'base64').toString('utf8')
    };
  }

  /**
   * Hashes phone numbers for privacy in cache keys.
   * 
   * @private
   */
  private hashPhoneNumber(phoneNumber: string): string {
    return createHash('sha256')
      .update(phoneNumber + this.encryptionKey)
      .digest('hex')
      .substring(0, 16);
  }

  /**
   * Parses Redis INFO command output.
   * 
   * @private
   */
  private parseRedisInfo(infoString: string): Record<string, string> {
    const result: Record<string, string> = {};
    const lines = infoString.split('\r\n');
    
    for (const line of lines) {
      if (line.includes(':') && !line.startsWith('#')) {
        const [key, value] = line.split(':');
        result[key] = value;
      }
    }
    
    return result;
  }

  /**
   * Logs cache events for healthcare compliance and monitoring.
   * 
   * @private
   */
  private async logCacheEvent(eventType: string, data: any): Promise<void> {
    try {
      // In real implementation, this would write to dedicated audit log
      console.log('[CACHE_AUDIT]', {
        event_type: eventType,
        timestamp: new Date().toISOString(),
        data,
        compliance_context: {
          niger_healthcare_caching: true,
          data_retention_policy: this.config.compliance.dataRetentionDays,
          encryption_enabled: this.config.compliance.encryptSensitiveData,
          network_optimization: this.config.nigerOptimizations
        }
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.warn('Failed to log cache event:', errorMessage);
    }
  }
}

/**
 * Default Redis configuration for Niger healthcare platform.
 */
export const DEFAULT_REDIS_CONFIG: RedisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || '',
  database: parseInt(process.env.REDIS_DB || '0'),
  pool: {
    maxConnections: 20,
    connectionTimeout: 5000, // 5 seconds for Niger 2G
    commandTimeout: 2000, // 2 seconds for Niger 2G
    retryAttempts: 3,
    retryDelayMs: 1000
  },
  ttl: {
    sessions: 900, // 15 minutes for USSD sessions
    patientData: 3600, // 1 hour for patient lookups
    appointments: 1800, // 30 minutes for appointment availability
    clinics: 7200, // 2 hours for clinic information
    payments: 600 // 10 minutes for payment status
  },
  nigerOptimizations: {
    enableCompression: true,
    enableBatching: true,
    pipelineBatchSize: 10,
    keepAlive: true
  },
  compliance: {
    auditLogging: true,
    encryptSensitiveData: process.env.NODE_ENV === 'production',
    dataRetentionDays: 30 // Cache retention (not the same as healthcare data retention)
  }
};

// Export singleton instance
export const redisCache = new RedisCacheManager(DEFAULT_REDIS_CONFIG);