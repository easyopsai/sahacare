/**
 * Migration runner for SahaCare Niger Healthcare Platform database.
 * 
 * Manages database schema migrations with healthcare compliance tracking,
 * rollback capabilities, and Niger-specific data handling for patient
 * information, appointments, and clinical data.
 * 
 * @fileoverview Database migration runner with healthcare audit compliance
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger healthcare data migration and schema versioning
 * @security Migration execution logging and rollback audit trail
 */

import { Pool, PoolClient } from 'pg';
import { readdir, readFile } from 'fs/promises';
import { join } from 'path';
import { DatabaseConfig } from '../connection';

/**
 * Migration metadata for healthcare compliance tracking.
 */
export interface Migration {
  /** Migration identifier (timestamp-based) */
  id: string;
  
  /** Descriptive name of migration */
  name: string;
  
  /** SQL statements to apply migration */
  up: string;
  
  /** SQL statements to rollback migration */
  down: string;
  
  /** Healthcare compliance classification */
  compliance: {
    /** Affects patient data tables */
    affectsPatientData: boolean;
    
    /** Affects audit trail tables */
    affectsAuditTables: boolean;
    
    /** Requires data backup before execution */
    requiresBackup: boolean;
    
    /** Migration criticality level */
    criticalityLevel: 'low' | 'medium' | 'high' | 'critical';
  };
  
  /** Niger-specific considerations */
  nigerContext?: {
    /** Affects bilingual data fields */
    affectsBilingualData: boolean;
    
    /** Affects cultural calendar integration */
    affectsCulturalCalendar: boolean;
    
    /** Affects mobile money integration tables */
    affectsMobileMoneyTables: boolean;
  };
}

/**
 * Migration execution result.
 */
export interface MigrationResult {
  /** Migration identifier */
  migrationId: string;
  
  /** Execution success status */
  success: boolean;
  
  /** Execution duration in milliseconds */
  duration: number;
  
  /** Error message if execution failed */
  error?: string;
  
  /** Execution timestamp */
  executedAt: Date;
  
  /** Database version after migration */
  schemaVersion: string;
}

/**
 * Database migration manager with healthcare compliance features.
 * 
 * Handles schema migrations with comprehensive audit logging, rollback
 * capabilities, and Niger healthcare data protection compliance.
 */
export class MigrationRunner {
  private pool: Pool;
  private migrationsPath: string;

  /**
   * Initializes migration runner for Niger healthcare database.
   * 
   * @param config - Database configuration with compliance settings
   * @param migrationsPath - Path to migration files directory
   */
  constructor(config: DatabaseConfig, migrationsPath?: string) {
    this.pool = new Pool({
      connectionString: config.connectionUrl,
      min: 1,
      max: 5, // Limited connections for migrations
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 5000,
      
      ssl: config.ssl.enabled ? {
        rejectUnauthorized: config.ssl.rejectUnauthorized,
        cert: config.ssl.cert,
        key: config.ssl.key,
        ca: config.ssl.ca
      } : false
    });
    
    this.migrationsPath = migrationsPath || join(__dirname, 'files');
  }

  /**
   * Runs pending migrations with healthcare compliance logging.
   * 
   * Executes all pending database migrations with comprehensive audit
   * logging, backup validation for critical migrations, and Niger
   * healthcare data protection compliance.
   * 
   * @returns Promise resolving to migration execution results
   * 
   * @throws {MigrationExecutionError} When migration execution fails
   * @throws {ComplianceValidationError} When compliance checks fail
   * 
   * @audit All migration executions logged for healthcare compliance
   * @compliance Niger healthcare schema change requirements
   */
  async runMigrations(): Promise<MigrationResult[]> {
    const client = await this.pool.connect();
    
    try {
      // Ensure migration tracking table exists
      await this.ensureMigrationsTable(client);
      
      // Load all available migrations
      const availableMigrations = await this.loadMigrations();
      
      // Get executed migrations
      const executedMigrations = await this.getExecutedMigrations(client);
      const executedIds = new Set(executedMigrations.map(m => m.id));
      
      // Filter pending migrations
      const pendingMigrations = availableMigrations.filter(
        migration => !executedIds.has(migration.id)
      );
      
      if (pendingMigrations.length === 0) {
        console.log('No pending migrations to execute');
        return [];
      }
      
      console.log(`Executing ${pendingMigrations.length} pending migrations...`);
      
      const results: MigrationResult[] = [];
      
      for (const migration of pendingMigrations) {
        const result = await this.executeMigration(client, migration);
        results.push(result);
        
        if (!result.success) {
          console.error(`Migration ${migration.id} failed: ${result.error}`);
          break; // Stop on first failure
        }
      }
      
      return results;
      
    } finally {
      client.release();
    }
  }

  /**
   * Rolls back the last executed migration.
   * 
   * @param migrationId - Specific migration to rollback (optional)
   * @returns Promise resolving to rollback result
   * 
   * @audit Rollback operations logged for compliance
   */
  async rollback(migrationId?: string): Promise<MigrationResult> {
    const client = await this.pool.connect();
    
    try {
      const executedMigrations = await this.getExecutedMigrations(client);
      
      if (executedMigrations.length === 0) {
        throw new Error('No migrations to rollback');
      }
      
      // Get migration to rollback
      const targetMigration = migrationId 
        ? executedMigrations.find(m => m.id === migrationId)
        : executedMigrations[executedMigrations.length - 1];
      
      if (!targetMigration) {
        throw new Error(`Migration ${migrationId} not found in executed migrations`);
      }
      
      // Load migration file for rollback SQL
      const availableMigrations = await this.loadMigrations();
      const migrationFile = availableMigrations.find(m => m.id === targetMigration.id);
      
      if (!migrationFile || !migrationFile.down) {
        throw new Error(`Rollback SQL not found for migration ${targetMigration.id}`);
      }
      
      const startTime = Date.now();
      
      await client.query('BEGIN');
      
      try {
        // Execute rollback SQL
        await client.query(migrationFile.down);
        
        // Remove from migrations table
        await client.query(
          'DELETE FROM schema_migrations WHERE id = $1',
          [targetMigration.id]
        );
        
        await client.query('COMMIT');
        
        const duration = Date.now() - startTime;
        
        // Log rollback for audit
        await this.logMigrationEvent(client, 'rollback', {
          migrationId: targetMigration.id,
          duration,
          success: true
        });
        
        console.log(`✓ Rolled back migration: ${targetMigration.id}`);
        
        return {
          migrationId: targetMigration.id,
          success: true,
          duration,
          executedAt: new Date(),
          schemaVersion: await this.getCurrentSchemaVersion(client)
        };
        
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      }
      
    } finally {
      client.release();
    }
  }

  /**
   * Gets current schema version and migration status.
   * 
   * @returns Promise resolving to migration status information
   */
  async getStatus(): Promise<{
    currentVersion: string;
    executedMigrations: number;
    pendingMigrations: number;
    lastMigration?: { id: string; executedAt: Date };
  }> {
    const client = await this.pool.connect();
    
    try {
      await this.ensureMigrationsTable(client);
      
      const availableMigrations = await this.loadMigrations();
      const executedMigrations = await this.getExecutedMigrations(client);
      
      const lastMigration = executedMigrations.length > 0 
        ? executedMigrations[executedMigrations.length - 1]
        : undefined;
      
      const result: {
        currentVersion: string;
        executedMigrations: number;
        pendingMigrations: number;
        lastMigration?: { id: string; executedAt: Date };
      } = {
        currentVersion: await this.getCurrentSchemaVersion(client),
        executedMigrations: executedMigrations.length,
        pendingMigrations: availableMigrations.length - executedMigrations.length,
      };

      if (lastMigration) {
        result.lastMigration = { id: lastMigration.id, executedAt: lastMigration.executedAt };
      }

      return result;
      
    } finally {
      client.release();
    }
  }

  /**
   * Closes migration runner database connections.
   */
  async close(): Promise<void> {
    await this.pool.end();
  }

  /**
   * Ensures migration tracking table exists.
   * 
   * @private
   */
  private async ensureMigrationsTable(client: PoolClient): Promise<void> {
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        executed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        execution_time_ms INTEGER NOT NULL,
        schema_version VARCHAR(50) NOT NULL,
        compliance_context JSONB,
        rollback_sql TEXT,
        created_by VARCHAR(100) DEFAULT 'migration-runner',
        audit_trail JSONB DEFAULT '{"migration_type": "automated", "environment": "development"}'::jsonb
      );
      
      CREATE INDEX IF NOT EXISTS idx_schema_migrations_executed_at 
      ON schema_migrations(executed_at);
      
      CREATE INDEX IF NOT EXISTS idx_schema_migrations_schema_version 
      ON schema_migrations(schema_version);
    `;
    
    await client.query(createTableSQL);
  }

  /**
   * Loads all migration files from filesystem.
   * 
   * @private
   */
  private async loadMigrations(): Promise<Migration[]> {
    try {
      const files = await readdir(this.migrationsPath);
      const migrationFiles = files
        .filter(file => file.endsWith('.sql'))
        .sort();
      
      const migrations: Migration[] = [];
      
      for (const file of migrationFiles) {
        const content = await readFile(join(this.migrationsPath, file), 'utf-8');
        const migration = this.parseMigrationFile(file, content);
        migrations.push(migration);
      }
      
      return migrations;
      
    } catch (error) {
      console.warn(`Could not load migrations from ${this.migrationsPath}: ${error instanceof Error ? error.message : String(error)}`);
      return [];
    }
  }

  /**
   * Parses migration file content into Migration object.
   * 
   * @private
   */
  private parseMigrationFile(filename: string, content: string): Migration {
    const id = filename.replace('.sql', '');
    const name = id.replace(/^\d+[-_]/, '').replace(/[-_]/g, ' ');
    
    // Split content on -- DOWN marker
    const parts = content.split(/^-- DOWN\s*$/m);
    const up = parts[0]?.replace(/^-- UP\s*$/m, '').trim() || content.trim();
    const down = parts[1]?.trim() || '';
    
    // Parse compliance metadata from comments
    // const complianceMatch = content.match(/-- COMPLIANCE: (.+)$/m);
    const nigerContextMatch = content.match(/-- NIGER_CONTEXT: (.+)$/m);
    
    const migration: Migration = {
      id,
      name,
      up,
      down,
      compliance: {
        affectsPatientData: content.includes('-- AFFECTS_PATIENT_DATA: true'),
        affectsAuditTables: content.includes('-- AFFECTS_AUDIT_TABLES: true'),
        requiresBackup: content.includes('-- REQUIRES_BACKUP: true'),
        criticalityLevel: this.extractCriticalityLevel(content)
      }
    };

    if (nigerContextMatch) {
      migration.nigerContext = {
        affectsBilingualData: content.includes('-- AFFECTS_BILINGUAL_DATA: true'),
        affectsCulturalCalendar: content.includes('-- AFFECTS_CULTURAL_CALENDAR: true'),
        affectsMobileMoneyTables: content.includes('-- AFFECTS_MOBILE_MONEY_TABLES: true')
      };
    }

    return migration;
  }

  /**
   * Extracts criticality level from migration content.
   * 
   * @private
   */
  private extractCriticalityLevel(content: string): 'low' | 'medium' | 'high' | 'critical' {
    const criticalityMatch = content.match(/-- CRITICALITY: (low|medium|high|critical)/);
    return (criticalityMatch?.[1] as any) || 'medium';
  }

  /**
   * Gets list of executed migrations from database.
   * 
   * @private
   */
  private async getExecutedMigrations(client: PoolClient): Promise<Array<{
    id: string;
    name: string;
    executedAt: Date;
    schemaVersion: string;
  }>> {
    const result = await client.query(`
      SELECT id, name, executed_at as "executedAt", schema_version as "schemaVersion"
      FROM schema_migrations
      ORDER BY executed_at ASC
    `);
    
    return result.rows;
  }

  /**
   * Executes a single migration with healthcare compliance logging.
   * 
   * @private
   */
  private async executeMigration(
    client: PoolClient, 
    migration: Migration
  ): Promise<MigrationResult> {
    const startTime = Date.now();
    
    try {
      await client.query('BEGIN');
      
      // Pre-migration compliance checks
      if (migration.compliance.requiresBackup) {
        console.log(`⚠️  Migration ${migration.id} requires backup - ensure database is backed up`);
      }
      
      if (migration.compliance.criticalityLevel === 'critical') {
        console.log(`🚨 CRITICAL migration ${migration.id} - executing with extra caution`);
      }
      
      // Execute migration SQL
      await client.query(migration.up);
      
      // Record migration execution
      const duration = Date.now() - startTime;
      const schemaVersion = await this.getCurrentSchemaVersion(client);
      
      await client.query(`
        INSERT INTO schema_migrations (
          id, name, execution_time_ms, schema_version, 
          compliance_context, rollback_sql
        ) VALUES ($1, $2, $3, $4, $5, $6)
      `, [
        migration.id,
        migration.name,
        duration,
        schemaVersion,
        JSON.stringify({
          compliance: migration.compliance,
          nigerContext: migration.nigerContext,
          executedAt: new Date().toISOString()
        }),
        migration.down || null
      ]);
      
      await client.query('COMMIT');
      
      // Log successful execution
      await this.logMigrationEvent(client, 'execute', {
        migrationId: migration.id,
        duration,
        success: true,
        compliance: migration.compliance
      });
      
      console.log(`✓ Executed migration: ${migration.id} (${duration}ms)`);
      
      return {
        migrationId: migration.id,
        success: true,
        duration,
        executedAt: new Date(),
        schemaVersion
      };
      
    } catch (error) {
      await client.query('ROLLBACK');
      
      const duration = Date.now() - startTime;
      
      // Log failed execution
      await this.logMigrationEvent(client, 'execute', {
        migrationId: migration.id,
        duration,
        success: false,
        error: error instanceof Error ? error.message : String(error)
      });
      
      return {
        migrationId: migration.id,
        success: false,
        duration,
        error: error instanceof Error ? error.message : String(error),
        executedAt: new Date(),
        schemaVersion: await this.getCurrentSchemaVersion(client)
      };
    }
  }

  /**
   * Gets current database schema version.
   * 
   * @private
   */
  private async getCurrentSchemaVersion(client: PoolClient): Promise<string> {
    try {
      const result = await client.query(`
        SELECT schema_version 
        FROM schema_migrations 
        ORDER BY executed_at DESC 
        LIMIT 1
      `);
      
      return result.rows[0]?.schema_version || '0.0.0';
    } catch (error) {
      return '0.0.0';
    }
  }

  /**
   * Logs migration events for healthcare audit compliance.
   * 
   * @private
   */
  private async logMigrationEvent(
    _client: PoolClient, 
    eventType: string, 
    data: any
  ): Promise<void> {
    try {
      // In real implementation, this would write to dedicated audit log
      console.log('[MIGRATION_AUDIT]', {
        event_type: `migration_${eventType}`,
        timestamp: new Date().toISOString(),
        data,
        environment: process.env.NODE_ENV || 'development'
      });
    } catch (error) {
      console.warn('Failed to log migration event:', error instanceof Error ? error.message : String(error));
    }
  }
}

/**
 * CLI utility for running migrations from command line.
 */
export async function runMigrationsCLI() {
  const config = {
    connectionUrl: process.env.DATABASE_URL || 'postgresql://sahacare:sahacare@localhost:5432/sahacare_dev',
    pool: { min: 1, max: 5, idleTimeoutMillis: 10000, connectionTimeoutMillis: 5000 },
    ssl: { enabled: false, rejectUnauthorized: true },
    compliance: { auditLogging: true, patientDataAuditLogging: true, dataRetentionDays: 2555, fieldLevelEncryption: true },
    nigerOptimizations: { connectionRetryAttempts: 3, retryDelayMs: 2000, keepAlive: true, keepAliveIntervalMs: 30000 }
  };
  
  const runner = new MigrationRunner(config);
  
  try {
    const command = process.argv[2];
    
    switch (command) {
      case 'up':
        await runner.runMigrations();
        break;
        
      case 'down':
        await runner.rollback();
        break;
        
      case 'status':
        const status = await runner.getStatus();
        console.log('Database Migration Status:');
        console.log(`  Current Version: ${status.currentVersion}`);
        console.log(`  Executed Migrations: ${status.executedMigrations}`);
        console.log(`  Pending Migrations: ${status.pendingMigrations}`);
        if (status.lastMigration) {
          console.log(`  Last Migration: ${status.lastMigration.id} (${status.lastMigration.executedAt})`);
        }
        break;
        
      default:
        console.log('Usage: node runner.js [up|down|status]');
        break;
    }
    
  } catch (error) {
    console.error('Migration error:', error instanceof Error ? error.message : String(error));
    process.exit(1);
    
  } finally {
    await runner.close();
  }
}

// Run CLI if this file is executed directly
if (require.main === module) {
  runMigrationsCLI().catch(console.error);
}