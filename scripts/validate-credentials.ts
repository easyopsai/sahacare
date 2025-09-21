#!/usr/bin/env ts-node

import { program } from 'commander';
import axios, { AxiosResponse } from 'axios';
import { createHash } from 'crypto';
import { performance } from 'perf_hooks';
import { nigerHealthcareSecretsManager } from '../infrastructure/secrets/aws-secrets-manager';

interface CredentialValidationResult {
  service: string;
  credentialType: string;
  isValid: boolean;
  responseTime: number;
  errorMessage?: string;
  details?: any;
  nigerCompliance?: boolean;
  lastChecked: Date;
}

interface ValidationConfig {
  timeout: number;
  retries: number;
  environment: 'development' | 'staging' | 'production';
  skipExternalCalls: boolean;
  enableNigerCompliance: boolean;
}

class NigerHealthcareCredentialValidator {
  private config: ValidationConfig;
  private results: CredentialValidationResult[] = [];

  constructor(config: Partial<ValidationConfig> = {}) {
    this.config = {
      timeout: 10000, // 10 seconds
      retries: 3,
      environment: (process.env.NODE_ENV as any) || 'development',
      skipExternalCalls: process.env.SKIP_EXTERNAL_VALIDATION === 'true',
      enableNigerCompliance: process.env.NIGER_COMPLIANCE_CHECK === 'true',
      ...config
    };

    console.log('🇳🇪 Niger Healthcare Credential Validator initialized');
    console.log(`📋 Environment: ${this.config.environment}`);
    console.log(`⏱️ Timeout: ${this.config.timeout}ms`);
    console.log(`🔄 Retries: ${this.config.retries}`);
  }

  // Main validation orchestrator
  async validateAllCredentials(): Promise<CredentialValidationResult[]> {
    console.log('\n🔍 Starting comprehensive credential validation...\n');

    const validationTasks = [
      () => this.validateEnvironmentVariables(),
      () => this.validateDatabaseCredentials(),
      () => this.validateRedisCredentials(),
      () => this.validateAirtelMoneyCredentials(),
      () => this.validateMoovMoneyCredentials(),
      () => this.validateSMSGatewayCredentials(),
      () => this.validateUSSDGatewayCredentials(),
      () => this.validateAWSCredentials(),
      () => this.validateJWTSecrets(),
      () => this.validateEncryptionKeys(),
      () => this.validateWebhookSecrets()
    ];

    // Run validations in parallel for performance
    await Promise.allSettled(
      validationTasks.map(task => task())
    );

    // Niger compliance check if enabled
    if (this.config.enableNigerCompliance) {
      await this.validateNigerCompliance();
    }

    this.generateValidationReport();
    return this.results;
  }

  // Validate environment variables exist and are properly formatted
  private async validateEnvironmentVariables(): Promise<void> {
    const requiredEnvVars = [
      'NODE_ENV',
      'DATABASE_URL',
      'REDIS_URL',
      'JWT_SECRET',
      'ENCRYPTION_KEY',
      'DEFAULT_TIMEZONE',
      'SUPPORTED_LANGUAGES'
    ];

    const conditionalEnvVars = {
      'AIRTEL_MONEY_CLIENT_ID': !this.isUsingMockService('AIRTEL_MONEY'),
      'MOOV_MONEY_API_KEY': !this.isUsingMockService('MOOV_MONEY'),
      'SMS_GATEWAY_API_KEY': !this.isUsingMockService('SMS_GATEWAY'),
      'USSD_GATEWAY_API_KEY': !this.isUsingMockService('USSD_GATEWAY')
    };

    console.log('📋 Validating environment variables...');

    for (const envVar of requiredEnvVars) {
      const startTime = performance.now();
      const value = process.env[envVar];
      const responseTime = performance.now() - startTime;

      this.results.push({
        service: 'Environment',
        credentialType: envVar,
        isValid: !!value,
        responseTime,
        errorMessage: !value ? `Missing required environment variable: ${envVar}` : undefined,
        lastChecked: new Date(),
        nigerCompliance: this.isNigerCompliantEnvVar(envVar)
      });
    }

    // Check conditional environment variables
    for (const [envVar, required] of Object.entries(conditionalEnvVars)) {
      if (required) {
        const startTime = performance.now();
        const value = process.env[envVar];
        const responseTime = performance.now() - startTime;

        this.results.push({
          service: 'Environment',
          credentialType: envVar,
          isValid: !!value,
          responseTime,
          errorMessage: !value ? `Missing external service credential: ${envVar}` : undefined,
          lastChecked: new Date(),
          nigerCompliance: true
        });
      }
    }

    console.log('✅ Environment variables validation completed');
  }

  // Validate database connection and credentials
  private async validateDatabaseCredentials(): Promise<void> {
    console.log('🗃️ Validating database credentials...');

    const startTime = performance.now();

    try {
      // Import database connection dynamically to avoid initialization issues
      const { testDatabaseConnection } = await import('../packages/database/src/connection');

      const isConnected = await this.withTimeout(
        testDatabaseConnection(),
        this.config.timeout
      );

      const responseTime = performance.now() - startTime;

      this.results.push({
        service: 'Database',
        credentialType: 'PostgreSQL Connection',
        isValid: isConnected,
        responseTime,
        lastChecked: new Date(),
        nigerCompliance: true,
        details: {
          host: this.maskCredential(process.env.DATABASE_HOST),
          port: process.env.DATABASE_PORT,
          database: process.env.DATABASE_NAME
        }
      });

    } catch (error) {
      const responseTime = performance.now() - startTime;

      this.results.push({
        service: 'Database',
        credentialType: 'PostgreSQL Connection',
        isValid: false,
        responseTime,
        errorMessage: error instanceof Error ? error.message : 'Database connection failed',
        lastChecked: new Date(),
        nigerCompliance: false
      });
    }

    console.log('✅ Database credentials validation completed');
  }

  // Validate Redis connection and credentials
  private async validateRedisCredentials(): Promise<void> {
    console.log('🔴 Validating Redis credentials...');

    const startTime = performance.now();

    try {
      // Test Redis connection
      const redis = await import('redis');
      const client = redis.createClient({
        url: process.env.REDIS_URL,
        socket: { connectTimeout: this.config.timeout }
      });

      await client.connect();
      await client.ping();
      await client.disconnect();

      const responseTime = performance.now() - startTime;

      this.results.push({
        service: 'Redis',
        credentialType: 'Redis Connection',
        isValid: true,
        responseTime,
        lastChecked: new Date(),
        nigerCompliance: true,
        details: {
          url: this.maskCredential(process.env.REDIS_URL)
        }
      });

    } catch (error) {
      const responseTime = performance.now() - startTime;

      this.results.push({
        service: 'Redis',
        credentialType: 'Redis Connection',
        isValid: false,
        responseTime,
        errorMessage: error instanceof Error ? error.message : 'Redis connection failed',
        lastChecked: new Date(),
        nigerCompliance: false
      });
    }

    console.log('✅ Redis credentials validation completed');
  }

  // Validate Airtel Money API credentials
  private async validateAirtelMoneyCredentials(): Promise<void> {
    console.log('📱 Validating Airtel Money credentials...');

    if (this.config.skipExternalCalls || this.isUsingMockService('AIRTEL_MONEY')) {
      this.results.push({
        service: 'Airtel Money',
        credentialType: 'API Credentials',
        isValid: true,
        responseTime: 0,
        lastChecked: new Date(),
        nigerCompliance: true,
        details: { note: 'Skipped - Using mock service or external calls disabled' }
      });
      return;
    }

    const startTime = performance.now();

    try {
      const clientId = process.env.AIRTEL_MONEY_CLIENT_ID;
      const clientSecret = process.env.AIRTEL_MONEY_CLIENT_SECRET;
      const apiUrl = process.env.AIRTEL_MONEY_API_URL || process.env.AIRTEL_MONEY_SANDBOX_URL;

      if (!clientId || !clientSecret || !apiUrl) {
        throw new Error('Missing Airtel Money credentials');
      }

      // Test authentication endpoint
      const authResponse = await this.withTimeout(
        axios.post(`${apiUrl}/auth`, {
          grant_type: 'client_credentials',
          client_id: clientId,
          client_secret: clientSecret
        }, {
          headers: { 'Content-Type': 'application/json' },
          timeout: this.config.timeout
        }),
        this.config.timeout
      );

      const responseTime = performance.now() - startTime;
      const isValid = authResponse.status === 200 && !!authResponse.data.access_token;

      this.results.push({
        service: 'Airtel Money',
        credentialType: 'API Credentials',
        isValid,
        responseTime,
        lastChecked: new Date(),
        nigerCompliance: true,
        details: {
          clientId: this.maskCredential(clientId),
          apiUrl: apiUrl,
          authResponseStatus: authResponse.status
        }
      });

    } catch (error) {
      const responseTime = performance.now() - startTime;

      this.results.push({
        service: 'Airtel Money',
        credentialType: 'API Credentials',
        isValid: false,
        responseTime,
        errorMessage: error instanceof Error ? error.message : 'Airtel Money authentication failed',
        lastChecked: new Date(),
        nigerCompliance: false
      });
    }

    console.log('✅ Airtel Money credentials validation completed');
  }

  // Validate Moov Money API credentials
  private async validateMoovMoneyCredentials(): Promise<void> {
    console.log('💰 Validating Moov Money credentials...');

    if (this.config.skipExternalCalls || this.isUsingMockService('MOOV_MONEY')) {
      this.results.push({
        service: 'Moov Money',
        credentialType: 'API Credentials',
        isValid: true,
        responseTime: 0,
        lastChecked: new Date(),
        nigerCompliance: true,
        details: { note: 'Skipped - Using mock service or external calls disabled' }
      });
      return;
    }

    const startTime = performance.now();

    try {
      const apiKey = process.env.MOOV_MONEY_API_KEY;
      const apiSecret = process.env.MOOV_MONEY_API_SECRET;
      const apiUrl = process.env.MOOV_MONEY_API_URL || process.env.MOOV_MONEY_SANDBOX_URL;

      if (!apiKey || !apiSecret || !apiUrl) {
        throw new Error('Missing Moov Money credentials');
      }

      // Test API key validation endpoint
      const testResponse = await this.withTimeout(
        axios.get(`${apiUrl}/auth/validate`, {
          headers: {
            'X-API-Key': apiKey,
            'X-API-Secret': apiSecret,
            'Content-Type': 'application/json'
          },
          timeout: this.config.timeout
        }),
        this.config.timeout
      );

      const responseTime = performance.now() - startTime;
      const isValid = testResponse.status === 200;

      this.results.push({
        service: 'Moov Money',
        credentialType: 'API Credentials',
        isValid,
        responseTime,
        lastChecked: new Date(),
        nigerCompliance: true,
        details: {
          apiKey: this.maskCredential(apiKey),
          apiUrl: apiUrl,
          validateResponseStatus: testResponse.status
        }
      });

    } catch (error) {
      const responseTime = performance.now() - startTime;

      this.results.push({
        service: 'Moov Money',
        credentialType: 'API Credentials',
        isValid: false,
        responseTime,
        errorMessage: error instanceof Error ? error.message : 'Moov Money validation failed',
        lastChecked: new Date(),
        nigerCompliance: false
      });
    }

    console.log('✅ Moov Money credentials validation completed');
  }

  // Validate SMS Gateway credentials
  private async validateSMSGatewayCredentials(): Promise<void> {
    console.log('📨 Validating SMS Gateway credentials...');

    if (this.config.skipExternalCalls || this.isUsingMockService('SMS_GATEWAY')) {
      this.results.push({
        service: 'SMS Gateway',
        credentialType: 'API Credentials',
        isValid: true,
        responseTime: 0,
        lastChecked: new Date(),
        nigerCompliance: true,
        details: { note: 'Skipped - Using mock service or external calls disabled' }
      });
      return;
    }

    const startTime = performance.now();

    try {
      const apiKey = process.env.SMS_GATEWAY_API_KEY;
      const apiUrl = process.env.SMS_GATEWAY_API_URL;

      if (!apiKey || !apiUrl) {
        throw new Error('Missing SMS Gateway credentials');
      }

      // Test SMS Gateway health endpoint
      const healthResponse = await this.withTimeout(
        axios.get(`${apiUrl}/health`, {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: this.config.timeout
        }),
        this.config.timeout
      );

      const responseTime = performance.now() - startTime;
      const isValid = healthResponse.status === 200;

      this.results.push({
        service: 'SMS Gateway',
        credentialType: 'API Credentials',
        isValid,
        responseTime,
        lastChecked: new Date(),
        nigerCompliance: true,
        details: {
          apiKey: this.maskCredential(apiKey),
          apiUrl: apiUrl,
          healthResponseStatus: healthResponse.status
        }
      });

    } catch (error) {
      const responseTime = performance.now() - startTime;

      this.results.push({
        service: 'SMS Gateway',
        credentialType: 'API Credentials',
        isValid: false,
        responseTime,
        errorMessage: error instanceof Error ? error.message : 'SMS Gateway validation failed',
        lastChecked: new Date(),
        nigerCompliance: false
      });
    }

    console.log('✅ SMS Gateway credentials validation completed');
  }

  // Validate USSD Gateway credentials
  private async validateUSSDGatewayCredentials(): Promise<void> {
    console.log('📱 Validating USSD Gateway credentials...');

    if (this.config.skipExternalCalls || this.isUsingMockService('USSD_GATEWAY')) {
      this.results.push({
        service: 'USSD Gateway',
        credentialType: 'API Credentials',
        isValid: true,
        responseTime: 0,
        lastChecked: new Date(),
        nigerCompliance: true,
        details: { note: 'Skipped - Using mock service or external calls disabled' }
      });
      return;
    }

    const startTime = performance.now();

    try {
      const apiKey = process.env.USSD_GATEWAY_API_KEY;
      const gatewayUrl = process.env.USSD_GATEWAY_URL;

      if (!apiKey || !gatewayUrl) {
        throw new Error('Missing USSD Gateway credentials');
      }

      // Test USSD Gateway status endpoint
      const statusResponse = await this.withTimeout(
        axios.get(`${gatewayUrl}/status`, {
          headers: {
            'X-API-Key': apiKey,
            'Content-Type': 'application/json'
          },
          timeout: this.config.timeout
        }),
        this.config.timeout
      );

      const responseTime = performance.now() - startTime;
      const isValid = statusResponse.status === 200;

      this.results.push({
        service: 'USSD Gateway',
        credentialType: 'API Credentials',
        isValid,
        responseTime,
        lastChecked: new Date(),
        nigerCompliance: true,
        details: {
          apiKey: this.maskCredential(apiKey),
          gatewayUrl: gatewayUrl,
          statusResponseStatus: statusResponse.status
        }
      });

    } catch (error) {
      const responseTime = performance.now() - startTime;

      this.results.push({
        service: 'USSD Gateway',
        credentialType: 'API Credentials',
        isValid: false,
        responseTime,
        errorMessage: error instanceof Error ? error.message : 'USSD Gateway validation failed',
        lastChecked: new Date(),
        nigerCompliance: false
      });
    }

    console.log('✅ USSD Gateway credentials validation completed');
  }

  // Validate AWS credentials and access
  private async validateAWSCredentials(): Promise<void> {
    console.log('☁️ Validating AWS credentials...');

    const startTime = performance.now();

    try {
      // Test AWS Secrets Manager access
      const healthCheck = await nigerHealthcareSecretsManager.healthCheck();
      const responseTime = performance.now() - startTime;

      this.results.push({
        service: 'AWS',
        credentialType: 'Secrets Manager Access',
        isValid: healthCheck.status === 'healthy',
        responseTime,
        lastChecked: new Date(),
        nigerCompliance: true,
        details: healthCheck.details,
        errorMessage: healthCheck.status !== 'healthy' ? 'AWS Secrets Manager access failed' : undefined
      });

    } catch (error) {
      const responseTime = performance.now() - startTime;

      this.results.push({
        service: 'AWS',
        credentialType: 'Secrets Manager Access',
        isValid: false,
        responseTime,
        errorMessage: error instanceof Error ? error.message : 'AWS credentials validation failed',
        lastChecked: new Date(),
        nigerCompliance: false
      });
    }

    console.log('✅ AWS credentials validation completed');
  }

  // Validate JWT secrets
  private async validateJWTSecrets(): Promise<void> {
    console.log('🔐 Validating JWT secrets...');

    const startTime = performance.now();

    try {
      const jwtSecret = process.env.JWT_SECRET;

      if (!jwtSecret) {
        throw new Error('Missing JWT_SECRET environment variable');
      }

      // Validate JWT secret strength
      const secretStrength = this.validateSecretStrength(jwtSecret);
      const responseTime = performance.now() - startTime;

      this.results.push({
        service: 'Security',
        credentialType: 'JWT Secret',
        isValid: secretStrength.isStrong,
        responseTime,
        lastChecked: new Date(),
        nigerCompliance: secretStrength.isStrong,
        details: {
          length: jwtSecret.length,
          strength: secretStrength.strength,
          recommendations: secretStrength.recommendations
        },
        errorMessage: !secretStrength.isStrong ? `Weak JWT secret: ${secretStrength.recommendations.join(', ')}` : undefined
      });

    } catch (error) {
      const responseTime = performance.now() - startTime;

      this.results.push({
        service: 'Security',
        credentialType: 'JWT Secret',
        isValid: false,
        responseTime,
        errorMessage: error instanceof Error ? error.message : 'JWT secret validation failed',
        lastChecked: new Date(),
        nigerCompliance: false
      });
    }

    console.log('✅ JWT secrets validation completed');
  }

  // Validate encryption keys
  private async validateEncryptionKeys(): Promise<void> {
    console.log('🔑 Validating encryption keys...');

    const startTime = performance.now();

    try {
      const encryptionKey = process.env.ENCRYPTION_KEY;

      if (!encryptionKey) {
        throw new Error('Missing ENCRYPTION_KEY environment variable');
      }

      // Validate encryption key strength and format
      const keyStrength = this.validateEncryptionKey(encryptionKey);
      const responseTime = performance.now() - startTime;

      this.results.push({
        service: 'Security',
        credentialType: 'Encryption Key',
        isValid: keyStrength.isValid,
        responseTime,
        lastChecked: new Date(),
        nigerCompliance: keyStrength.isValid,
        details: {
          length: encryptionKey.length,
          format: keyStrength.format,
          recommendations: keyStrength.recommendations
        },
        errorMessage: !keyStrength.isValid ? `Invalid encryption key: ${keyStrength.recommendations.join(', ')}` : undefined
      });

    } catch (error) {
      const responseTime = performance.now() - startTime;

      this.results.push({
        service: 'Security',
        credentialType: 'Encryption Key',
        isValid: false,
        responseTime,
        errorMessage: error instanceof Error ? error.message : 'Encryption key validation failed',
        lastChecked: new Date(),
        nigerCompliance: false
      });
    }

    console.log('✅ Encryption keys validation completed');
  }

  // Validate webhook secrets
  private async validateWebhookSecrets(): Promise<void> {
    console.log('🔗 Validating webhook secrets...');

    const webhookSecrets = [
      { name: 'AIRTEL_MONEY_WEBHOOK_SECRET', service: 'Airtel Money' },
      { name: 'MOOV_MONEY_WEBHOOK_SECRET', service: 'Moov Money' },
      { name: 'SMS_GATEWAY_WEBHOOK_SECRET', service: 'SMS Gateway' },
      { name: 'USSD_WEBHOOK_SECRET', service: 'USSD Gateway' }
    ];

    for (const webhook of webhookSecrets) {
      const startTime = performance.now();

      try {
        const secret = process.env[webhook.name];

        if (!secret) {
          throw new Error(`Missing ${webhook.name} environment variable`);
        }

        const secretStrength = this.validateSecretStrength(secret);
        const responseTime = performance.now() - startTime;

        this.results.push({
          service: webhook.service,
          credentialType: 'Webhook Secret',
          isValid: secretStrength.isStrong,
          responseTime,
          lastChecked: new Date(),
          nigerCompliance: secretStrength.isStrong,
          details: {
            length: secret.length,
            strength: secretStrength.strength
          },
          errorMessage: !secretStrength.isStrong ? `Weak webhook secret for ${webhook.service}` : undefined
        });

      } catch (error) {
        const responseTime = performance.now() - startTime;

        this.results.push({
          service: webhook.service,
          credentialType: 'Webhook Secret',
          isValid: false,
          responseTime,
          errorMessage: error instanceof Error ? error.message : `Webhook secret validation failed for ${webhook.service}`,
          lastChecked: new Date(),
          nigerCompliance: false
        });
      }
    }

    console.log('✅ Webhook secrets validation completed');
  }

  // Validate Niger healthcare compliance
  private async validateNigerCompliance(): Promise<void> {
    console.log('🇳🇪 Validating Niger healthcare compliance...');

    const complianceChecks = [
      {
        name: 'Data Residency',
        check: () => this.checkDataResidencyCompliance(),
        required: true
      },
      {
        name: 'Healthcare Encryption',
        check: () => this.checkHealthcareEncryptionCompliance(),
        required: true
      },
      {
        name: 'Audit Logging',
        check: () => this.checkAuditLoggingCompliance(),
        required: true
      },
      {
        name: 'Retention Policy',
        check: () => this.checkRetentionPolicyCompliance(),
        required: true
      }
    ];

    for (const compliance of complianceChecks) {
      const startTime = performance.now();

      try {
        const result = await compliance.check();
        const responseTime = performance.now() - startTime;

        this.results.push({
          service: 'Niger Compliance',
          credentialType: compliance.name,
          isValid: result.isCompliant,
          responseTime,
          lastChecked: new Date(),
          nigerCompliance: result.isCompliant,
          details: result.details,
          errorMessage: !result.isCompliant ? result.message : undefined
        });

      } catch (error) {
        const responseTime = performance.now() - startTime;

        this.results.push({
          service: 'Niger Compliance',
          credentialType: compliance.name,
          isValid: false,
          responseTime,
          errorMessage: error instanceof Error ? error.message : `Niger compliance check failed for ${compliance.name}`,
          lastChecked: new Date(),
          nigerCompliance: false
        });
      }
    }

    console.log('✅ Niger healthcare compliance validation completed');
  }

  // Helper methods
  private isUsingMockService(service: string): boolean {
    return process.env[`USE_MOCK_${service}`] === 'true';
  }

  private isNigerCompliantEnvVar(envVar: string): boolean {
    const nigerComplianceVars = [
      'DEFAULT_TIMEZONE',
      'SUPPORTED_LANGUAGES',
      'ENABLE_AUDIT_LOGGING',
      'DATA_RETENTION_DAYS',
      'PATIENT_DATA_ENCRYPTION'
    ];
    return nigerComplianceVars.includes(envVar);
  }

  private maskCredential(credential?: string): string {
    if (!credential) return 'N/A';
    if (credential.length <= 8) return '*'.repeat(credential.length);
    return credential.substring(0, 4) + '*'.repeat(credential.length - 8) + credential.substring(credential.length - 4);
  }

  private validateSecretStrength(secret: string): { isStrong: boolean; strength: string; recommendations: string[] } {
    const recommendations: string[] = [];
    let strength = 'weak';

    if (secret.length < 32) {
      recommendations.push('Use at least 32 characters');
    }

    if (!/[A-Z]/.test(secret)) {
      recommendations.push('Include uppercase letters');
    }

    if (!/[a-z]/.test(secret)) {
      recommendations.push('Include lowercase letters');
    }

    if (!/[0-9]/.test(secret)) {
      recommendations.push('Include numbers');
    }

    if (!/[^A-Za-z0-9]/.test(secret)) {
      recommendations.push('Include special characters');
    }

    if (secret.length >= 32 && recommendations.length <= 1) {
      strength = 'strong';
    } else if (secret.length >= 24 && recommendations.length <= 2) {
      strength = 'medium';
    }

    return {
      isStrong: strength === 'strong',
      strength,
      recommendations
    };
  }

  private validateEncryptionKey(key: string): { isValid: boolean; format: string; recommendations: string[] } {
    const recommendations: string[] = [];
    let format = 'unknown';

    // Check for AES-256 key length (32 bytes = 64 hex chars or 44 base64 chars)
    if (key.length === 64 && /^[0-9a-fA-F]+$/.test(key)) {
      format = 'hex';
    } else if (key.length === 44 && /^[A-Za-z0-9+/]+=*$/.test(key)) {
      format = 'base64';
    } else if (key.length === 32) {
      format = 'raw';
    } else {
      recommendations.push('Use 32-byte key for AES-256');
    }

    if (key.includes('dev') || key.includes('test') || key.includes('example')) {
      recommendations.push('Remove development/test artifacts from key');
    }

    return {
      isValid: recommendations.length === 0,
      format,
      recommendations
    };
  }

  private async checkDataResidencyCompliance(): Promise<{ isCompliant: boolean; message?: string; details: any }> {
    // Check if data residency is properly configured for Niger
    const region = process.env.AWS_REGION || process.env.PROD_AWS_REGION;
    const isNigerCompliant = region === 'af-south-1'; // Closest AWS region to Niger

    return {
      isCompliant: isNigerCompliant,
      message: isNigerCompliant ? undefined : 'AWS region must be af-south-1 for Niger data residency',
      details: { currentRegion: region, requiredRegion: 'af-south-1' }
    };
  }

  private async checkHealthcareEncryptionCompliance(): Promise<{ isCompliant: boolean; message?: string; details: any }> {
    const encryptionEnabled = process.env.PATIENT_DATA_ENCRYPTION === 'true';
    const encryptionKey = process.env.ENCRYPTION_KEY;

    return {
      isCompliant: encryptionEnabled && !!encryptionKey,
      message: !encryptionEnabled ? 'Patient data encryption must be enabled' : undefined,
      details: { encryptionEnabled, hasEncryptionKey: !!encryptionKey }
    };
  }

  private async checkAuditLoggingCompliance(): Promise<{ isCompliant: boolean; message?: string; details: any }> {
    const auditEnabled = process.env.ENABLE_AUDIT_LOGGING === 'true';

    return {
      isCompliant: auditEnabled,
      message: !auditEnabled ? 'Audit logging must be enabled for Niger healthcare compliance' : undefined,
      details: { auditLoggingEnabled: auditEnabled }
    };
  }

  private async checkRetentionPolicyCompliance(): Promise<{ isCompliant: boolean; message?: string; details: any }> {
    const retentionDays = parseInt(process.env.DATA_RETENTION_DAYS || '0');
    const sevenYearsInDays = 7 * 365; // 2555 days
    const isCompliant = retentionDays >= sevenYearsInDays;

    return {
      isCompliant,
      message: !isCompliant ? 'Data retention must be at least 7 years (2555 days) for Niger healthcare' : undefined,
      details: { currentRetentionDays: retentionDays, requiredRetentionDays: sevenYearsInDays }
    };
  }

  private async withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
    const timeout = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error(`Operation timed out after ${timeoutMs}ms`)), timeoutMs);
    });

    return Promise.race([promise, timeout]);
  }

  private generateValidationReport(): void {
    console.log('\n📊 NIGER HEALTHCARE CREDENTIAL VALIDATION REPORT\n');
    console.log('='.repeat(80));

    const groupedResults = this.results.reduce((acc, result) => {
      if (!acc[result.service]) acc[result.service] = [];
      acc[result.service].push(result);
      return acc;
    }, {} as Record<string, CredentialValidationResult[]>);

    let totalCredentials = 0;
    let validCredentials = 0;
    let nigerCompliantCredentials = 0;

    for (const [service, results] of Object.entries(groupedResults)) {
      console.log(`\n🔍 ${service.toUpperCase()}`);
      console.log('-'.repeat(40));

      for (const result of results) {
        totalCredentials++;
        if (result.isValid) validCredentials++;
        if (result.nigerCompliance) nigerCompliantCredentials++;

        const status = result.isValid ? '✅ VALID' : '❌ INVALID';
        const compliance = result.nigerCompliance ? '🇳🇪' : '⚠️';
        const responseTime = `${result.responseTime.toFixed(2)}ms`;

        console.log(`  ${status} ${compliance} ${result.credentialType} (${responseTime})`);

        if (result.errorMessage) {
          console.log(`    ❌ Error: ${result.errorMessage}`);
        }

        if (result.details && Object.keys(result.details).length > 0) {
          console.log(`    📋 Details: ${JSON.stringify(result.details, null, 2).replace(/\n/g, '\n    ')}`);
        }
      }
    }

    console.log('\n' + '='.repeat(80));
    console.log('📈 SUMMARY STATISTICS');
    console.log('='.repeat(80));
    console.log(`Total Credentials Checked: ${totalCredentials}`);
    console.log(`Valid Credentials: ${validCredentials}/${totalCredentials} (${((validCredentials/totalCredentials)*100).toFixed(1)}%)`);
    console.log(`Niger Compliant: ${nigerCompliantCredentials}/${totalCredentials} (${((nigerCompliantCredentials/totalCredentials)*100).toFixed(1)}%)`);

    const failedCredentials = this.results.filter(r => !r.isValid);
    if (failedCredentials.length > 0) {
      console.log('\n❌ FAILED VALIDATIONS:');
      failedCredentials.forEach(result => {
        console.log(`  - ${result.service}: ${result.credentialType} - ${result.errorMessage}`);
      });
    }

    const nonCompliantCredentials = this.results.filter(r => !r.nigerCompliance);
    if (nonCompliantCredentials.length > 0) {
      console.log('\n⚠️ NON-COMPLIANT CREDENTIALS:');
      nonCompliantCredentials.forEach(result => {
        console.log(`  - ${result.service}: ${result.credentialType}`);
      });
    }

    console.log('\n' + '='.repeat(80));
    console.log(`🕐 Validation completed at: ${new Date().toISOString()}`);
    console.log(`🌍 Timezone: ${process.env.DEFAULT_TIMEZONE || 'UTC'}`);
    console.log(`🏥 Environment: ${this.config.environment}`);
    console.log('='.repeat(80) + '\n');
  }
}

// CLI interface
async function main() {
  program
    .name('validate-credentials')
    .description('Niger Healthcare Platform Credential Validator')
    .version('1.0.0')
    .option('-e, --environment <env>', 'Environment to validate', 'development')
    .option('-t, --timeout <ms>', 'Timeout for validation requests', '10000')
    .option('-r, --retries <count>', 'Number of retries for failed requests', '3')
    .option('--skip-external', 'Skip external API calls')
    .option('--niger-compliance', 'Enable Niger healthcare compliance checks')
    .option('--output <format>', 'Output format (console|json|csv)', 'console')
    .action(async (options) => {
      try {
        const validator = new NigerHealthcareCredentialValidator({
          environment: options.environment,
          timeout: parseInt(options.timeout),
          retries: parseInt(options.retries),
          skipExternalCalls: options.skipExternal,
          enableNigerCompliance: options.nigerCompliance
        });

        const results = await validator.validateAllCredentials();

        if (options.output === 'json') {
          console.log(JSON.stringify(results, null, 2));
        } else if (options.output === 'csv') {
          console.log('Service,CredentialType,IsValid,ResponseTime,ErrorMessage,NigerCompliance,LastChecked');
          results.forEach(result => {
            console.log(`${result.service},${result.credentialType},${result.isValid},${result.responseTime},${result.errorMessage || ''},${result.nigerCompliance},${result.lastChecked.toISOString()}`);
          });
        }

        // Exit with error code if any validations failed
        const hasFailures = results.some(r => !r.isValid);
        process.exit(hasFailures ? 1 : 0);

      } catch (error) {
        console.error('❌ Credential validation failed:', error);
        process.exit(1);
      }
    });

  program.parse();
}

// Run if called directly
if (require.main === module) {
  main().catch(console.error);
}

export { NigerHealthcareCredentialValidator, CredentialValidationResult, ValidationConfig };