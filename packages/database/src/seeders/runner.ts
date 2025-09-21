/**
 * Database seeders runner for SahaCare Niger Healthcare Platform.
 * 
 * Provides development and test data seeding with Niger cultural context,
 * realistic healthcare scenarios, and comprehensive bilingual content
 * for thorough system testing and development.
 * 
 * @fileoverview Database seeding system with Niger healthcare test data
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger healthcare realistic test data without real patient info
 * @cultural Authentic Niger names, locations, and cultural considerations
 */

import { Pool, PoolClient } from 'pg';
import { DatabaseConfig } from '../connection';

/**
 * Seeder configuration and metadata.
 */
export interface SeederConfig {
  /** Seeder identifier */
  name: string;
  
  /** Environment where seeder should run */
  environment: 'development' | 'test' | 'staging';
  
  /** Dependencies (other seeders that must run first) */
  dependencies: string[];
  
  /** Whether seeder can be run multiple times safely */
  idempotent: boolean;
}

/**
 * Seeder execution result.
 */
export interface SeederResult {
  /** Seeder name */
  name: string;
  
  /** Execution success status */
  success: boolean;
  
  /** Number of records created */
  recordsCreated: number;
  
  /** Execution duration */
  duration: number;
  
  /** Error message if failed */
  error?: string;
}

/**
 * Database seeder manager for Niger healthcare development data.
 * 
 * Creates realistic test data including Niger regions, clinics, patients,
 * appointments, and payment scenarios with proper cultural context and
 * bilingual support for comprehensive development testing.
 */
export class SeedRunner {
  private pool: Pool;
  private environment: string;

  /**
   * Initializes seeder runner for Niger healthcare platform.
   * 
   * @param config - Database configuration
   * @param environment - Target environment (development, test, staging)
   */
  constructor(config: DatabaseConfig, environment: string = 'development') {
    this.pool = new Pool({
      connectionString: config.connectionUrl,
      min: 1,
      max: 10,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 5000,
      
      ssl: config.ssl.enabled ? {
        rejectUnauthorized: config.ssl.rejectUnauthorized,
        cert: config.ssl.cert,
        key: config.ssl.key,
        ca: config.ssl.ca
      } : false
    });
    
    this.environment = environment;
  }

  /**
   * Runs all seeders for the specified environment.
   * 
   * @returns Promise resolving to seeding results
   */
  async runSeeders(): Promise<SeederResult[]> {
    const client = await this.pool.connect();
    
    try {
      await this.ensureSeedersTable(client);
      
      const seeders = this.getSeedersForEnvironment();
      const results: SeederResult[] = [];
      
      for (const seeder of seeders) {
        console.log(`Running seeder: ${seeder.name}...`);
        const result = await this.executeSeederiIfNeeded(client, seeder);
        results.push(result);
        
        if (!result.success) {
          console.error(`Seeder ${seeder.name} failed: ${result.error}`);
          break;
        }
      }
      
      return results;
      
    } finally {
      client.release();
    }
  }

  /**
   * Clears all seeded data (development/test only).
   * 
   * @returns Promise resolving when data is cleared
   */
  async clearSeedData(): Promise<void> {
    if (this.environment === 'production') {
      throw new Error('Cannot clear seed data in production environment');
    }
    
    const client = await this.pool.connect();
    
    try {
      console.log('Clearing seed data...');
      
      // Clear in reverse dependency order
      await client.query('TRUNCATE sms_communications CASCADE');
      await client.query('TRUNCATE payment_transactions CASCADE');
      await client.query('TRUNCATE appointments CASCADE');
      await client.query('TRUNCATE clinic_providers CASCADE');
      await client.query('TRUNCATE patients CASCADE');
      await client.query('TRUNCATE healthcare_providers CASCADE');
      await client.query('TRUNCATE clinics CASCADE');
      
      // Clear seeder tracking
      await client.query('DELETE FROM seeders_log WHERE environment = $1', [this.environment]);
      
      console.log('✓ Seed data cleared successfully');
      
    } finally {
      client.release();
    }
  }

  /**
   * Closes database connections.
   */
  async close(): Promise<void> {
    await this.pool.end();
  }

  /**
   * Ensures seeders tracking table exists.
   * 
   * @private
   */
  private async ensureSeedersTable(client: PoolClient): Promise<void> {
    await client.query(`
      CREATE TABLE IF NOT EXISTS seeders_log (
        name VARCHAR(100) PRIMARY KEY,
        environment VARCHAR(20) NOT NULL,
        executed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        records_created INTEGER DEFAULT 0,
        execution_time_ms INTEGER DEFAULT 0
      );
    `);
  }

  /**
   * Gets list of seeders for current environment.
   * 
   * @private
   */
  // TODO(bmad-backlog): Introduce topological ordering so SeederConfig.dependencies are enforced
  // instead of manual array sequencing.
  private getSeedersForEnvironment(): SeederConfig[] {
    const baseSeeders: SeederConfig[] = [
      {
        name: 'niger_regions',
        environment: 'development',
        dependencies: [],
        idempotent: true
      },
      {
        name: 'supported_languages',
        environment: 'development',
        dependencies: [],
        idempotent: true
      },
      {
        name: 'appointment_statuses',
        environment: 'development',
        dependencies: [],
        idempotent: true
      },
      {
        name: 'payment_methods',
        environment: 'development',
        dependencies: [],
        idempotent: true
      },
      {
        name: 'healthcare_providers',
        environment: 'development',
        dependencies: ['supported_languages'],
        idempotent: false
      },
      {
        name: 'clinics',
        environment: 'development',
        dependencies: ['niger_regions'],
        idempotent: false
      },
      {
        name: 'clinic_providers',
        environment: 'development',
        dependencies: ['clinics', 'healthcare_providers'],
        idempotent: false
      },
      {
        name: 'patients',
        environment: 'development',
        dependencies: ['niger_regions', 'supported_languages'],
        idempotent: false
      },
      {
        name: 'appointments',
        environment: 'development',
        dependencies: ['patients', 'clinic_providers', 'appointment_statuses'],
        idempotent: false
      }
    ];

    return baseSeeders.filter(seeder => 
      seeder.environment === this.environment || 
      this.environment === 'test'
    );
  }

  /**
   * Executes seeder if it hasn't been run yet.
   * 
   * @private
   */
  private async executeSeederiIfNeeded(
    client: PoolClient, 
    seeder: SeederConfig
  ): Promise<SeederResult> {
    // Check if already executed
    const existingResult = await client.query(
      'SELECT * FROM seeders_log WHERE name = $1 AND environment = $2',
      [seeder.name, this.environment]
    );
    
    if (existingResult.rows.length > 0 && seeder.idempotent) {
      return {
        name: seeder.name,
        success: true,
        recordsCreated: 0,
        duration: 0
      };
    }
    
    const startTime = Date.now();
    
    try {
      const recordsCreated = await this.runSeeder(client, seeder.name);
      const duration = Date.now() - startTime;
      
      // Record execution
      await client.query(`
        INSERT INTO seeders_log (name, environment, records_created, execution_time_ms)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (name) DO UPDATE SET
          executed_at = NOW(),
          records_created = EXCLUDED.records_created,
          execution_time_ms = EXCLUDED.execution_time_ms
      `, [seeder.name, this.environment, recordsCreated, duration]);
      
      console.log(`✓ Seeder ${seeder.name} completed (${recordsCreated} records, ${duration}ms)`);
      
      return {
        name: seeder.name,
        success: true,
        recordsCreated,
        duration
      };
      
    } catch (error) {
      const duration = Date.now() - startTime;
      
      return {
        name: seeder.name,
        success: false,
        recordsCreated: 0,
        duration,
        error: error instanceof Error ? error.message : String(error)
      };
    }
  }

  /**
   * Executes specific seeder by name.
   * 
   * @private
   */
  private async runSeeder(client: PoolClient, seederName: string): Promise<number> {
    switch (seederName) {
      case 'niger_regions':
        return this.seedNigerRegions(client);
      
      case 'supported_languages':
        return this.seedSupportedLanguages(client);
      
      case 'appointment_statuses':
        return this.seedAppointmentStatuses(client);
      
      case 'payment_methods':
        return this.seedPaymentMethods(client);
      
      case 'healthcare_providers':
        return this.seedHealthcareProviders(client);
      
      case 'clinics':
        return this.seedClinics(client);
      
      case 'clinic_providers':
        return this.seedClinicProviders(client);
      
      case 'patients':
        return this.seedPatients(client);
      
      case 'appointments':
        return this.seedAppointments(client);
      
      default:
        throw new Error(`Unknown seeder: ${seederName}`);
    }
  }

  /**
   * Seeds Niger administrative regions.
   * 
   * @private
   */
  private async seedNigerRegions(client: PoolClient): Promise<number> {
    const regions = [
      {
        code: 'NE-1',
        french: 'Agadez',
        hausa: 'Agadaz',
        capital: 'Agadez',
        population: 487620
      },
      {
        code: 'NE-2',
        french: 'Diffa',
        hausa: 'Diffa',
        capital: 'Diffa',
        population: 593821
      },
      {
        code: 'NE-3',
        french: 'Dosso',
        hausa: 'Dosso',
        capital: 'Dosso',
        population: 2037713
      },
      {
        code: 'NE-4',
        french: 'Maradi',
        hausa: 'Maradi',
        capital: 'Maradi',
        population: 3402094
      },
      {
        code: 'NE-5',
        french: 'Tahoua',
        hausa: 'Tahuwa',
        capital: 'Tahoua',
        population: 3328365
      },
      {
        code: 'NE-6',
        french: 'Tillabéri',
        hausa: 'Tila Beri',
        capital: 'Tillabéri',
        population: 2722482
      },
      {
        code: 'NE-7',
        french: 'Zinder',
        hausa: 'Zinder',
        capital: 'Zinder',
        population: 3539764
      },
      {
        code: 'NE-8',
        french: 'Niamey',
        hausa: 'Niamey',
        capital: 'Niamey',
        population: 1302910
      }
    ];

    for (const region of regions) {
      await client.query(`
        INSERT INTO niger_regions (
          region_code, region_name_french, region_name_hausa, 
          capital_city, population, healthcare_facilities_count
        ) VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (region_code) DO NOTHING
      `, [
        region.code, region.french, region.hausa, 
        region.capital, region.population, Math.floor(region.population / 50000)
      ]);
    }

    return regions.length;
  }

  /**
   * Seeds supported languages configuration.
   * 
   * @private
   */
  private async seedSupportedLanguages(client: PoolClient): Promise<number> {
    const languages = [
      {
        code: 'hausa',
        name: 'Hausa',
        nativeName: 'Hausa',
        isDefault: true,
        terminologyLevel: 'vernacular',
        smsOptimization: {
          maxLength: 160,
          characterSet: 'gsm-7bit-extended',
          abbreviations: {
            'appointment': 'alka',
            'doctor': 'likita',
            'clinic': 'asibitin'
          }
        }
      },
      {
        code: 'french',
        name: 'French',
        nativeName: 'Français',
        isDefault: false,
        terminologyLevel: 'technical-professional',
        smsOptimization: {
          maxLength: 160,
          characterSet: 'gsm-7bit',
          abbreviations: {
            'rendez-vous': 'RDV',
            'médecin': 'Dr.',
            'confirmation': 'confirm.'
          }
        }
      }
    ];

    for (const lang of languages) {
      await client.query(`
        INSERT INTO supported_languages (
          code, name, native_name, is_default, 
          healthcare_terminology_level, sms_optimization
        ) VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (code) DO UPDATE SET
          name = EXCLUDED.name,
          native_name = EXCLUDED.native_name,
          healthcare_terminology_level = EXCLUDED.healthcare_terminology_level,
          sms_optimization = EXCLUDED.sms_optimization
      `, [
        lang.code, lang.name, lang.nativeName, lang.isDefault,
        lang.terminologyLevel, JSON.stringify(lang.smsOptimization)
      ]);
    }

    return languages.length;
  }

  /**
   * Seeds appointment status options.
   * 
   * @private
   */
  private async seedAppointmentStatuses(client: PoolClient): Promise<number> {
    const statuses = [
      {
        code: 'scheduled',
        french: 'Programmé',
        hausa: 'An shirya',
        descFrench: 'Rendez-vous confirmé et programmé',
        descHausa: 'An tabbatar da alkawari',
        isFinal: false,
        allowsRescheduling: true
      },
      {
        code: 'confirmed',
        french: 'Confirmé',
        hausa: 'An tabbatar',
        descFrench: 'Patient a confirmé sa présence',
        descHausa: 'Majiyyaci ya tabbatar da zuwa',
        isFinal: false,
        allowsRescheduling: true
      },
      {
        code: 'in_progress',
        french: 'En cours',
        hausa: 'Yana gudana',
        descFrench: 'Consultation en cours',
        descHausa: 'Ana gudanar da jarrabawa',
        isFinal: false,
        allowsRescheduling: false
      },
      {
        code: 'completed',
        french: 'Terminé',
        hausa: 'An gama',
        descFrench: 'Consultation terminée avec succès',
        descHausa: 'An gama jarrabawa cikin nasara',
        isFinal: true,
        allowsRescheduling: false
      },
      {
        code: 'cancelled',
        french: 'Annulé',
        hausa: 'An soke',
        descFrench: 'Rendez-vous annulé',
        descHausa: 'An soke alkawari',
        isFinal: true,
        allowsRescheduling: true
      },
      {
        code: 'no_show',
        french: 'Absent',
        hausa: 'Bai zo ba',
        descFrench: 'Patient ne s\'est pas présenté',
        descHausa: 'Majiyyaci bai zo ba',
        isFinal: true,
        allowsRescheduling: true
      }
    ];

    for (const status of statuses) {
      await client.query(`
        INSERT INTO appointment_statuses (
          code, name_french, name_hausa, description_french, 
          description_hausa, is_final_status, allows_rescheduling
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (code) DO UPDATE SET
          name_french = EXCLUDED.name_french,
          name_hausa = EXCLUDED.name_hausa,
          description_french = EXCLUDED.description_french,
          description_hausa = EXCLUDED.description_hausa,
          is_final_status = EXCLUDED.is_final_status,
          allows_rescheduling = EXCLUDED.allows_rescheduling
      `, [
        status.code, status.french, status.hausa, 
        status.descFrench, status.descHausa, 
        status.isFinal, status.allowsRescheduling
      ]);
    }

    return statuses.length;
  }

  /**
   * Seeds payment methods available in Niger.
   * 
   * @private
   */
  private async seedPaymentMethods(client: PoolClient): Promise<number> {
    const paymentMethods = [
      {
        code: 'cash',
        french: 'Espèces',
        hausa: 'Kudin hannu',
        provider: 'cash',
        isMobileMoney: false,
        processingFee: 0.0,
        minAmount: 100,
        maxAmount: null
      },
      {
        code: 'airtel_money',
        french: 'Airtel Money',
        hausa: 'Airtel Money',
        provider: 'airtel',
        isMobileMoney: true,
        processingFee: 0.015, // 1.5%
        minAmount: 100,
        maxAmount: 500000
      },
      {
        code: 'moov_money',
        french: 'Moov Money',
        hausa: 'Moov Money',
        provider: 'moov',
        isMobileMoney: true,
        processingFee: 0.02, // 2%
        minAmount: 100,
        maxAmount: 300000
      }
    ];

    for (const method of paymentMethods) {
      await client.query(`
        INSERT INTO payment_methods (
          code, name_french, name_hausa, provider, is_mobile_money,
          processing_fee_percentage, minimum_amount_xof, maximum_amount_xof
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (code) DO UPDATE SET
          name_french = EXCLUDED.name_french,
          name_hausa = EXCLUDED.name_hausa,
          provider = EXCLUDED.provider,
          is_mobile_money = EXCLUDED.is_mobile_money,
          processing_fee_percentage = EXCLUDED.processing_fee_percentage,
          minimum_amount_xof = EXCLUDED.minimum_amount_xof,
          maximum_amount_xof = EXCLUDED.maximum_amount_xof
      `, [
        method.code, method.french, method.hausa, method.provider,
        method.isMobileMoney, method.processingFee, 
        method.minAmount, method.maxAmount
      ]);
    }

    return paymentMethods.length;
  }

  /**
   * Seeds healthcare providers with Niger-appropriate names.
   * 
   * @private
   */
  private async seedHealthcareProviders(client: PoolClient): Promise<number> {
    const providers = [
      {
        code: 'DR001',
        firstName: 'Aminata',
        lastName: 'Diallo',
        title: 'Dr.',
        specialization: 'Médecine générale',
        license: 'MED-NE-2019-001',
        licenseExpiry: '2026-12-31',
        experience: 8,
        languages: ['french', 'hausa'],
        phone: '+22790123456',
        email: 'a.diallo@sahacare.ne'
      },
      {
        code: 'DR002',
        firstName: 'Ousmane',
        lastName: 'Mamadou',
        title: 'Dr.',
        specialization: 'Pédiatrie',
        license: 'MED-NE-2020-002',
        licenseExpiry: '2027-12-31',
        experience: 6,
        languages: ['french', 'hausa'],
        phone: '+22790123457',
        email: 'o.mamadou@sahacare.ne'
      },
      {
        code: 'NR001',
        firstName: 'Fatima',
        lastName: 'Ibrahim',
        title: 'Infirmière',
        specialization: 'Soins généraux',
        license: 'INF-NE-2021-001',
        licenseExpiry: '2026-12-31',
        experience: 4,
        languages: ['french', 'hausa'],
        phone: '+22790123458',
        email: 'f.ibrahim@sahacare.ne'
      }
    ];

    for (const provider of providers) {
      await client.query(`
        INSERT INTO healthcare_providers (
          provider_code, first_name, last_name, title, specialization,
          license_number, license_expiry_date, years_of_experience,
          languages_spoken, phone, email
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      `, [
        provider.code, provider.firstName, provider.lastName, provider.title,
        provider.specialization, provider.license, provider.licenseExpiry,
        provider.experience, provider.languages, provider.phone, provider.email
      ]);
    }

    return providers.length;
  }

  /**
   * Seeds clinics across Niger regions.
   * 
   * @private
   */
  private async seedClinics(client: PoolClient): Promise<number> {
    const clinics = [
      {
        code: 'CLN001',
        frenchName: 'Centre de Santé Niamey Central',
        hausaName: 'Cibiyar Lafiya ta Niamey',
        regionCode: 'NE-8',
        addressFrench: '123 Avenue du Sahel, Niamey',
        addressHausa: 'Titin Sahel 123, Niamey',
        city: 'Niamey',
        phone: '+22720123456',
        email: 'niamey.central@sahacare.ne',
        license: 'CLN-NE-2023-001',
        licenseExpiry: '2025-12-31'
      },
      {
        code: 'CLN002',
        frenchName: 'Clinique Maradi',
        hausaName: 'Asibitin Maradi',
        regionCode: 'NE-4',
        addressFrench: 'Quartier Sabon Gari, Maradi',
        addressHausa: 'Unguwar Sabon Gari, Maradi',
        city: 'Maradi',
        phone: '+22720123457',
        email: 'maradi@sahacare.ne',
        license: 'CLN-NE-2023-002',
        licenseExpiry: '2025-12-31'
      }
    ];

    for (const clinic of clinics) {
      // Get region ID
      const regionResult = await client.query(
        'SELECT id FROM niger_regions WHERE region_code = $1',
        [clinic.regionCode]
      );
      
      if (regionResult.rows.length === 0) continue;
      
      await client.query(`
        INSERT INTO clinics (
          clinic_code, name_french, name_hausa, niger_region_id,
          address_french, address_hausa, city, phone_primary, email,
          license_number, license_expiry_date
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      `, [
        clinic.code, clinic.frenchName, clinic.hausaName, regionResult.rows[0].id,
        clinic.addressFrench, clinic.addressHausa, clinic.city,
        clinic.phone, clinic.email, clinic.license, clinic.licenseExpiry
      ]);
    }

    return clinics.length;
  }

  /**
   * Seeds clinic-provider relationships.
   * 
   * @private
   */
  private async seedClinicProviders(client: PoolClient): Promise<number> {
    // Get clinic and provider IDs
    const clinicsResult = await client.query('SELECT id, clinic_code FROM clinics');
    const providersResult = await client.query('SELECT id, provider_code FROM healthcare_providers');
    
    const relationships = [
      { clinicCode: 'CLN001', providerCode: 'DR001', role: 'primary', fee: 5000 },
      { clinicCode: 'CLN001', providerCode: 'NR001', role: 'secondary', fee: 3000 },
      { clinicCode: 'CLN002', providerCode: 'DR002', role: 'primary', fee: 4500 }
    ];

    let count = 0;
    for (const rel of relationships) {
      const clinic = clinicsResult.rows.find(c => c.clinic_code === rel.clinicCode);
      const provider = providersResult.rows.find(p => p.provider_code === rel.providerCode);
      
      if (clinic && provider) {
        await client.query(`
          INSERT INTO clinic_providers (
            clinic_id, provider_id, role, consultation_fee_xof
          ) VALUES ($1, $2, $3, $4)
        `, [clinic.id, provider.id, rel.role, rel.fee]);
        count++;
      }
    }

    return count;
  }

  /**
   * Seeds test patients with encrypted data.
   * 
   * @private
   */
  private async seedPatients(client: PoolClient): Promise<number> {
    // Get first region ID for test patients
    const regionResult = await client.query(
      'SELECT id FROM niger_regions WHERE region_code = $1',
      ['NE-8'] // Niamey
    );
    
    if (regionResult.rows.length === 0) return 0;
    
    const patients = [
      {
        number: 'SH-2025-000001',
        firstName: 'Aisha',
        lastName: 'Mamadou',
        preferredName: 'Aisha M.',
        phone: '+22790567890',
        email: 'aisha.test@example.com',
        language: 'hausa'
      },
      {
        number: 'SH-2025-000002',
        firstName: 'Ibrahim',
        lastName: 'Diallo',
        preferredName: 'Ibrahim D.',
        phone: '+22790567891',
        email: 'ibrahim.test@example.com',
        language: 'french'
      }
    ];

    for (const patient of patients) {
      // Encrypt sensitive data (simplified for demo)
      const firstNameEncrypted = Buffer.from(patient.firstName, 'utf8');
      const lastNameEncrypted = Buffer.from(patient.lastName, 'utf8');
      const phoneEncrypted = Buffer.from(patient.phone, 'utf8');
      const emailEncrypted = Buffer.from(patient.email, 'utf8');
      
      await client.query(`
        INSERT INTO patients (
          patient_number, first_name_encrypted, last_name_encrypted,
          preferred_name, phone_encrypted, email_encrypted,
          niger_region_id, preferred_language, data_processing_consent
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      `, [
        patient.number, firstNameEncrypted, lastNameEncrypted,
        patient.preferredName, phoneEncrypted, emailEncrypted,
        regionResult.rows[0].id, patient.language, true
      ]);
    }

    return patients.length;
  }

  /**
   * Seeds sample appointments.
   * 
   * @private
   */
  private async seedAppointments(client: PoolClient): Promise<number> {
    // Get patient and clinic-provider data
    const patientsResult = await client.query('SELECT id, patient_number FROM patients LIMIT 2');
    const clinicProvidersResult = await client.query(`
      SELECT cp.id, cp.clinic_id, cp.provider_id, cp.consultation_fee_xof
      FROM clinic_providers cp
      LIMIT 1
    `);
    
    if (patientsResult.rows.length === 0 || clinicProvidersResult.rows.length === 0) {
      return 0;
    }

    const appointments = [
      {
        number: 'APT-2025-08-000001',
        patientId: patientsResult.rows[0].id,
        scheduledDate: '2025-08-25',
        scheduledTime: '10:00:00',
        reasonFrench: 'Consultation générale',
        reasonHausa: 'Jarrabawa ta gaba daya'
      }
    ];

    for (const apt of appointments) {
      const clinicProvider = clinicProvidersResult.rows[0];
      
      await client.query(`
        INSERT INTO appointments (
          appointment_number, patient_id, clinic_id, provider_id,
          scheduled_date, scheduled_time, reason_french, reason_hausa,
          consultation_fee_xof
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      `, [
        apt.number, apt.patientId, clinicProvider.clinic_id, clinicProvider.provider_id,
        apt.scheduledDate, apt.scheduledTime, apt.reasonFrench, apt.reasonHausa,
        clinicProvider.consultation_fee_xof
      ]);
    }

    return appointments.length;
  }
}

/**
 * CLI utility for running seeders from command line.
 */
export async function runSeedersCLI() {
  const config = {
    connectionUrl: process.env.DATABASE_URL || 'postgresql://sahacare:sahacare@localhost:5432/sahacare_dev',
    pool: { min: 1, max: 10, idleTimeoutMillis: 10000, connectionTimeoutMillis: 5000 },
    ssl: { enabled: false, rejectUnauthorized: true },
    compliance: { auditLogging: true, patientDataAuditLogging: true, dataRetentionDays: 2555, fieldLevelEncryption: true },
    nigerOptimizations: { connectionRetryAttempts: 3, retryDelayMs: 2000, keepAlive: true, keepAliveIntervalMs: 30000 }
  };
  
  const environment = process.env.NODE_ENV || 'development';
  const runner = new SeedRunner(config, environment);
  
  try {
    const command = process.argv[2];
    
    switch (command) {
      case 'run':
        console.log(`Running seeders for ${environment} environment...`);
        const results = await runner.runSeeders();
        console.log(`Seeding completed. ${results.filter(r => r.success).length}/${results.length} seeders succeeded.`);
        break;
        
      case 'clear':
        if (environment === 'production') {
          console.error('Cannot clear seed data in production');
          process.exit(1);
        }
        await runner.clearSeedData();
        break;
        
      default:
        console.log('Usage: node runner.js [run|clear]');
        break;
    }
    
  } catch (error) {
    console.error('Seeding error:', error instanceof Error ? error.message : String(error));
    process.exit(1);
    
  } finally {
    await runner.close();
  }
}

// Run CLI if this file is executed directly
if (require.main === module) {
  runSeedersCLI().catch(console.error);
}