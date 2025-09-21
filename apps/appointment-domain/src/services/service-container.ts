/**
 * Service Container for SahaCare Niger Healthcare Platform
 * 
 * Dependency injection container for managing service dependencies
 * with proper lifecycle management and configuration for Niger healthcare context.
 * 
 * @fileoverview Service container with dependency injection for appointment domain
 * @version 1.0.0
 * @since 2025-08-31
 * @compliance Niger healthcare service configuration and lifecycle management
 * @pattern Dependency Injection with singleton and factory patterns
 */

import { Pool } from 'pg';
import Redis from 'ioredis';
import { PatientRepository, IPatientRepository } from '../repositories/patient.repository';
import { ClinicRepository, IClinicRepository } from '../repositories/clinic.repository';
import { AppointmentRepository, IAppointmentRepository } from '../repositories/appointment.repository';
import { SlotSnapshotService, ISlotSnapshotService } from './slot-snapshot.service';
import { PatientsController } from '../controllers/patients.controller';
import { AppointmentsController } from '../controllers/appointments.controller';

/**
 * Service configuration interface for environment-specific settings.
 */
export interface ServiceConfig {
    database: {
        host: string;
        port: number;
        database: string;
        user: string;
        password: string;
        ssl?: boolean;
        poolSize?: number;
    };
    redis: {
        host: string;
        port: number;
        password?: string;
        db?: number;
        keyPrefix?: string;
    };
    encryption: {
        key: string;
        algorithm?: string;
    };
    niger: {
        timezone: string;
        defaultLanguage: 'hausa' | 'french';
        supportedLanguages: string[];
    };
    performance: {
        ussdResponseThresholdMs: number;
        cacheDefaultTTL: number;
    };
}

/**
 * Service lifecycle states for proper cleanup and monitoring.
 */
enum ServiceState {
    UNINITIALIZED = 'uninitialized',
    INITIALIZING = 'initializing',
    INITIALIZED = 'initialized',
    STARTING = 'starting',
    RUNNING = 'running',
    STOPPING = 'stopping',
    STOPPED = 'stopped',
    ERROR = 'error'
}

/**
 * Service container class managing all dependencies for the appointment domain.
 */
export class ServiceContainer {
    private state: ServiceState = ServiceState.UNINITIALIZED;
    private readonly config: ServiceConfig;
    
    // Infrastructure services
    private dbPool?: Pool;
    private redisClient?: Redis;
    
    // Repository layer
    private patientRepository?: IPatientRepository;
    private clinicRepository?: IClinicRepository;
    private appointmentRepository?: IAppointmentRepository;
    
    // Service layer
    private slotSnapshotService?: ISlotSnapshotService;
    
    // Controller layer
    private patientsController?: PatientsController;
    private appointmentsController?: AppointmentsController;

    constructor(config: ServiceConfig) {
        this.config = config;
    }

    /**
     * Initializes all services and their dependencies.
     */
    async initialize(): Promise<void> {
        if (this.state !== ServiceState.UNINITIALIZED) {
            throw new Error(`Cannot initialize from state: ${this.state}`);
        }

        this.state = ServiceState.INITIALIZING;

        try {
            console.log('Initializing SahaCare Appointment Domain services...');

            // Initialize infrastructure services
            await this.initializeDatabase();
            await this.initializeRedis();

            // Initialize repository layer
            this.initializeRepositories();

            // Initialize service layer
            this.initializeServices();

            // Initialize controller layer
            this.initializeControllers();

            // Validate all services are properly initialized
            await this.validateServices();

            this.state = ServiceState.INITIALIZED;
            console.log('SahaCare Appointment Domain services initialized successfully');

        } catch (error) {
            this.state = ServiceState.ERROR;
            console.error('Failed to initialize services:', error);
            throw error;
        }
    }

    /**
     * Starts all services and performs health checks.
     */
    async start(): Promise<void> {
        if (this.state !== ServiceState.INITIALIZED) {
            throw new Error(`Cannot start from state: ${this.state}`);
        }

        this.state = ServiceState.STARTING;

        try {
            console.log('Starting SahaCare Appointment Domain services...');

            // Perform health checks
            await this.performHealthChecks();

            // Warm caches if configured
            if (process.env.WARM_CACHE_ON_STARTUP === 'true') {
                await this.warmCaches();
            }

            this.state = ServiceState.RUNNING;
            console.log('SahaCare Appointment Domain services started successfully');

        } catch (error) {
            this.state = ServiceState.ERROR;
            console.error('Failed to start services:', error);
            throw error;
        }
    }

    /**
     * Stops all services and cleans up resources.
     */
    async stop(): Promise<void> {
        if (this.state !== ServiceState.RUNNING) {
            console.warn(`Stopping from non-running state: ${this.state}`);
        }

        this.state = ServiceState.STOPPING;

        try {
            console.log('Stopping SahaCare Appointment Domain services...');

            // Close database connections
            if (this.dbPool) {
                await this.dbPool.end();
                console.log('Database pool closed');
            }

            // Close Redis connections
            if (this.redisClient) {
                this.redisClient.disconnect();
                console.log('Redis connection closed');
            }

            this.state = ServiceState.STOPPED;
            console.log('SahaCare Appointment Domain services stopped successfully');

        } catch (error) {
            this.state = ServiceState.ERROR;
            console.error('Error stopping services:', error);
            throw error;
        }
    }

    /**
     * Gets current service state.
     */
    getState(): ServiceState {
        return this.state;
    }

    /**
     * Gets service configuration.
     */
    getConfig(): ServiceConfig {
        return { ...this.config };
    }

    // Getter methods for accessing services
    getPatientRepository(): IPatientRepository {
        if (!this.patientRepository) {
            throw new Error('Patient repository not initialized');
        }
        return this.patientRepository;
    }

    getClinicRepository(): IClinicRepository {
        if (!this.clinicRepository) {
            throw new Error('Clinic repository not initialized');
        }
        return this.clinicRepository;
    }

    getAppointmentRepository(): IAppointmentRepository {
        if (!this.appointmentRepository) {
            throw new Error('Appointment repository not initialized');
        }
        return this.appointmentRepository;
    }

    getSlotSnapshotService(): ISlotSnapshotService {
        if (!this.slotSnapshotService) {
            throw new Error('SlotSnapshot service not initialized');
        }
        return this.slotSnapshotService;
    }

    getPatientsController(): PatientsController {
        if (!this.patientsController) {
            throw new Error('Patients controller not initialized');
        }
        return this.patientsController;
    }

    getAppointmentsController(): AppointmentsController {
        if (!this.appointmentsController) {
            throw new Error('Appointments controller not initialized');
        }
        return this.appointmentsController;
    }

    getDbPool(): Pool {
        if (!this.dbPool) {
            throw new Error('Database pool not initialized');
        }
        return this.dbPool;
    }

    getRedisClient(): Redis {
        if (!this.redisClient) {
            throw new Error('Redis client not initialized');
        }
        return this.redisClient;
    }

    /**
     * Initializes PostgreSQL database connection pool.
     */
    private async initializeDatabase(): Promise<void> {
        console.log('Initializing database connection...');

        this.dbPool = new Pool({
            host: this.config.database.host,
            port: this.config.database.port,
            database: this.config.database.database,
            user: this.config.database.user,
            password: this.config.database.password,
            ssl: this.config.database.ssl,
            max: this.config.database.poolSize || 20,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 2000,
        });

        // Test connection
        const client = await this.dbPool.connect();
        try {
            await client.query('SELECT NOW()');
            console.log('Database connection established successfully');
        } finally {
            client.release();
        }
    }

    /**
     * Initializes Redis client for caching.
     */
    private async initializeRedis(): Promise<void> {
        console.log('Initializing Redis connection...');

        const redisOptions: any = {
            host: this.config.redis.host,
            port: this.config.redis.port,
            db: this.config.redis.db || 0,
            keyPrefix: this.config.redis.keyPrefix || 'sahacare:',
            maxRetriesPerRequest: 3,
            lazyConnect: true
        };

        if (this.config.redis.password) {
            redisOptions.password = this.config.redis.password;
        }

        this.redisClient = new Redis(redisOptions);

        // Test connection
        await this.redisClient.connect();
        await this.redisClient.ping();
        console.log('Redis connection established successfully');
    }

    /**
     * Initializes repository layer with database dependencies.
     */
    private initializeRepositories(): void {
        console.log('Initializing repositories...');

        if (!this.dbPool) {
            throw new Error('Database pool must be initialized before repositories');
        }

        this.patientRepository = new PatientRepository(
            this.dbPool,
            this.config.encryption.key
        );

        this.clinicRepository = new ClinicRepository(this.dbPool);

        this.appointmentRepository = new AppointmentRepository(this.dbPool);

        console.log('Repositories initialized successfully');
    }

    /**
     * Initializes service layer with repository dependencies.
     */
    private initializeServices(): void {
        console.log('Initializing services...');

        if (!this.dbPool || !this.redisClient) {
            throw new Error('Infrastructure services must be initialized before business services');
        }

        this.slotSnapshotService = new SlotSnapshotService(
            this.dbPool,
            this.redisClient,
            {
                defaultTTL: this.config.performance.cacheDefaultTTL,
                performanceThresholdMs: this.config.performance.ussdResponseThresholdMs,
                cacheKeyPrefix: this.config.redis.keyPrefix || 'sahacare:slots:'
            }
        );

        console.log('Services initialized successfully');
    }

    /**
     * Initializes controller layer with service dependencies.
     */
    private initializeControllers(): void {
        console.log('Initializing controllers...');

        if (!this.patientRepository || !this.appointmentRepository || !this.slotSnapshotService) {
            throw new Error('Repositories and services must be initialized before controllers');
        }

        this.patientsController = new PatientsController(this.patientRepository);

        this.appointmentsController = new AppointmentsController(
            this.appointmentRepository,
            this.slotSnapshotService
        );

        console.log('Controllers initialized successfully');
    }

    /**
     * Validates that all required services are properly initialized.
     */
    private async validateServices(): Promise<void> {
        console.log('Validating service initialization...');

        const requiredServices = [
            'dbPool',
            'redisClient', 
            'patientRepository',
            'clinicRepository',
            'appointmentRepository',
            'slotSnapshotService',
            'patientsController',
            'appointmentsController'
        ];

        for (const service of requiredServices) {
            if (!(this as any)[service]) {
                throw new Error(`Required service not initialized: ${service}`);
            }
        }

        console.log('All services validated successfully');
    }

    /**
     * Performs health checks on all services.
     */
    private async performHealthChecks(): Promise<void> {
        console.log('Performing health checks...');

        // Database health check
        const dbClient = await this.dbPool!.connect();
        try {
            await dbClient.query('SELECT 1');
        } finally {
            dbClient.release();
        }

        // Redis health check
        await this.redisClient!.ping();

        console.log('Health checks passed successfully');
    }

    /**
     * Warms caches for improved performance.
     */
    private async warmCaches(): Promise<void> {
        console.log('Warming caches for improved performance...');

        try {
            // Get all operational clinics
            const clinics = await this.clinicRepository!.search({ 
                status: 'operational' as any,
                limit: 50 
            });

            // Warm cache for next 3 days for each clinic
            const warmPromises = clinics.map(clinic => 
                this.slotSnapshotService!.warmCache(clinic.id, 3)
            );

            const results = await Promise.allSettled(warmPromises);
            const successful = results.filter(r => r.status === 'fulfilled').length;
            const failed = results.length - successful;

            console.log(`Cache warming completed: ${successful} successful, ${failed} failed`);

        } catch (error) {
            console.warn('Cache warming failed, continuing startup:', error);
        }
    }
}

/**
 * Creates and configures service container from environment variables.
 */
export function createServiceContainer(): ServiceContainer {
    const config: ServiceConfig = {
        database: {
            host: process.env.DATABASE_HOST || 'localhost',
            port: parseInt(process.env.DATABASE_PORT || '5432'),
            database: process.env.DATABASE_NAME || 'sahacare_dev',
            user: process.env.DATABASE_USER || 'sahacare_user',
            password: process.env.DATABASE_PASSWORD || 'sahacare_password',
            ssl: process.env.DATABASE_SSL === 'true',
            poolSize: parseInt(process.env.DATABASE_POOL_SIZE || '20')
        },
        redis: {
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT || '6379'),
            password: process.env.REDIS_PASSWORD || undefined,
            db: parseInt(process.env.REDIS_DB || '0'),
            keyPrefix: process.env.REDIS_KEY_PREFIX || 'sahacare:'
        },
        encryption: {
            key: process.env.ENCRYPTION_KEY || 'your_32_character_encryption_key_here',
            algorithm: 'aes-256-gcm'
        },
        niger: {
            timezone: process.env.DEFAULT_TIMEZONE || 'Africa/Niamey',
            defaultLanguage: (process.env.DEFAULT_LANGUAGE as 'hausa' | 'french') || 'french',
            supportedLanguages: (process.env.SUPPORTED_LANGUAGES || 'hausa,french').split(',')
        },
        performance: {
            ussdResponseThresholdMs: parseInt(process.env.USSD_RESPONSE_THRESHOLD_MS || '2000'),
            cacheDefaultTTL: parseInt(process.env.CACHE_DEFAULT_TTL || '3600')
        }
    };

    return new ServiceContainer(config);
}

// Global service container instance
let globalContainer: ServiceContainer | null = null;

/**
 * Gets or creates the global service container instance.
 */
export function getServiceContainer(): ServiceContainer {
    if (!globalContainer) {
        globalContainer = createServiceContainer();
    }
    return globalContainer;
}

/**
 * Initializes and starts the global service container.
 */
export async function initializeServices(): Promise<ServiceContainer> {
    const container = getServiceContainer();
    await container.initialize();
    await container.start();
    return container;
}

/**
 * Stops the global service container.
 */
export async function stopServices(): Promise<void> {
    if (globalContainer) {
        await globalContainer.stop();
        globalContainer = null;
    }
}